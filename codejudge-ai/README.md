# CodeJudge AI

> AI-Powered Code Analysis, Code Review & Learning Platform

A full-stack MERN application where you write code in an in-browser Monaco
editor, run it against real test input via Judge0, get a structured AI code
review from Google Gemini (bugs, complexity, security, interview-readiness,
and more), track your progress with XP/streaks/badges, and export any review
as a PDF report.

Built as a college major project — see `docs/PHASE_LOG.md` for the phase-by-phase
build history.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Installation Guide](#installation-guide)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Deployment Guide (Docker)](#deployment-guide-docker)
- [Screenshots](#screenshots)
- [Future Scope](#future-scope)

---

## Features

- **Auth** — register/login/logout with JWT, protected routes, profile
- **Monaco code editor** — JavaScript, Python, Java, C++; themes, font size,
  keyboard shortcuts, auto-save to localStorage
- **Judge0 execution** — run code with custom stdin, see stdout/stderr,
  execution time, memory, and status
- **Gemini AI review** — syntax/runtime/logical errors (with *why* and
  *fix*), code smells, readability/naming/performance/security/interview-
  readiness scores, time/space complexity, missing edge cases, professional
  suggestions, and a "Learn From This" section (common mistakes, interview
  questions, practice problems)
- **History** — every review saved, searchable, filterable by language,
  sortable, bookmarkable, deletable
- **PDF reports** — one click to export any review as a polished PDF
- **Dashboard** — total reviews, average score, XP, streaks, badges, score
  trend chart, language usage chart, recent analyses, bookmarks
- **Gamification** — XP for running/analyzing code and bookmarking, daily
  streaks, badges (first analysis, bug hunter, polyglot, 7/30-day streaks)

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, React Router,
  Axios, React Hook Form, Monaco Editor, Chart.js, React Hot Toast
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT + bcrypt
- **AI:** Google Gemini API
- **Code Execution:** Judge0 API
- **PDF Generation:** pdfkit
- **Containerization:** Docker + docker-compose (nginx serves the built frontend)

## Folder Structure

```
codejudge-ai/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # editor/, dashboard/, charts/, layout/, ui/, common/
│   │   ├── pages/            # route-level pages
│   │   ├── layouts/           # DashboardLayout (sidebar shell)
│   │   ├── hooks/              # useAuth, useDashboard, useHistory, useEditorSettings, ...
│   │   ├── context/             # AuthContext
│   │   ├── services/             # one file per API resource (axios calls)
│   │   ├── utils/                 # constants, helpers
│   │   └── styles/                 # Tailwind entrypoint
│   ├── Dockerfile
│   └── nginx.conf
├── server/                  # Express backend (MVC)
│   ├── config/               # db.js, constants.js
│   ├── controllers/           # request handlers
│   ├── middleware/             # auth, error handling
│   ├── models/                   # Mongoose schemas (User, Analysis)
│   ├── routes/                    # one router per resource
│   ├── services/                    # judge0Service, geminiService, reportService
│   ├── validators/                   # express-validator chains
│   ├── utils/                         # gamification, JWT helpers, seed script
│   └── Dockerfile
├── docs/
│   └── PHASE_LOG.md         # build history
├── docker-compose.yml
└── README.md
```

## Installation Guide

### Prerequisites

- Node.js ≥ 18
- MongoDB (local install, or use the `mongo` service from `docker-compose.yml`)
- A [Google Gemini API key](https://ai.google.dev/)
- A [Judge0 API key](https://rapidapi.com/judge0-official/api/judge0-ce) (RapidAPI's
  free tier works fine for development) — or point at a self-hosted Judge0 instance

### Local development (two terminals)

```bash
# 1. Clone
git clone <your-repo-url>
cd codejudge-ai

# 2. Backend
cd server
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, GEMINI_API_KEY, JUDGE0_API_KEY
npm install
npm run dev             # http://localhost:5000

# 3. Frontend (in a new terminal)
cd client
cp .env.example .env
npm install
npm run dev              # http://localhost:5173, proxies /api to :5000
```

Open `http://localhost:5173`, register an account, and you're in.

### Docker (single command)

See [Deployment Guide](#deployment-guide-docker) below.

## Environment Variables

### `server/.env`

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | Frontend origin, used for CORS |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `JWT_EXPIRE` | JWT expiry (e.g. `7d`) |
| `JWT_COOKIE_EXPIRE` | Cookie expiry in days |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | e.g. `gemini-1.5-flash` |
| `JUDGE0_API_URL` | Judge0 base URL (RapidAPI or self-hosted) |
| `JUDGE0_API_KEY` | RapidAPI key (omit for a self-hosted instance with no auth) |
| `JUDGE0_API_HOST` | RapidAPI host header |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | API rate limiting |
| `MAX_FILE_UPLOAD_MB` | Upload size cap |

### `client/.env`

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Only needed for production builds where the API isn't behind the same origin/proxy as the frontend |

## API Documentation

All routes are prefixed with `/api`. Protected routes require either the
`token` httpOnly cookie or an `Authorization: Bearer <token>` header.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create an account |
| POST | `/auth/login` | — | Log in |
| POST | `/auth/logout` | ✓ | Log out |
| GET | `/auth/me` | ✓ | Current user profile |
| PUT | `/auth/profile` | ✓ | Update profile |
| PUT | `/auth/password` | ✓ | Change password |
| GET | `/dashboard/stats` | ✓ | XP, level, streak, totals, language usage |
| GET | `/dashboard/recent` | ✓ | Recent analyses |
| GET | `/dashboard/bookmarks` | ✓ | Bookmarked analyses |
| GET | `/dashboard/progress` | ✓ | Score trend (weekly/monthly) |
| POST | `/execution/run` | ✓ | Run code via Judge0 |
| POST | `/analysis/analyze` | ✓ | Get a Gemini AI review, saved to history |
| GET | `/history` | ✓ | List history (search/filter/sort/paginate) |
| GET | `/history/:id` | ✓ | Full detail for one analysis |
| DELETE | `/history/:id` | ✓ | Delete an analysis |
| PATCH | `/history/:id/bookmark` | ✓ | Toggle bookmark |
| GET | `/reports/:analysisId/download` | ✓ | Download that analysis as a PDF |
| GET | `/health` | — | Liveness check (used by Docker healthchecks) |

## Deployment Guide (Docker)

The whole stack — MongoDB, the Express API, and the React app (built and
served by nginx) — runs with one command via the root `docker-compose.yml`.

```bash
# 1. Configure the backend
cp server/.env.example server/.env
# edit server/.env — at minimum set JWT_SECRET, GEMINI_API_KEY, JUDGE0_API_KEY

# 2. Build and start everything
docker compose up --build

# 3. Open the app
# http://localhost        (frontend, served by nginx)
# http://localhost:5000    (API, also reachable directly if needed)
```

What each service does:

- **`mongo`** — official MongoDB image, data persisted in the `mongo_data` volume
- **`server`** — the Express API, built from `server/Dockerfile`. `docker-compose.yml`
  overrides `MONGO_URI` (to point at the `mongo` service by name, not `127.0.0.1`)
  and `CLIENT_URL` (to `http://localhost`) — everything else comes from `server/.env`
- **`client`** — a two-stage build (`client/Dockerfile`): compiles the Vite app,
  then serves the static bundle with nginx. `client/nginx.conf` proxies `/api/*`
  to the `server` container and falls back to `index.html` for React Router's
  client-side routes

To stop everything: `docker compose down` (add `-v` to also wipe the MongoDB volume).

### Deploying to a real domain

- Put a TLS-terminating reverse proxy (Caddy, or nginx/Certbot) in front of the
  `client` service, or replace `client/nginx.conf`'s `listen 80` with your own
  TLS config
- Update `CLIENT_URL` in `docker-compose.yml` to your real domain — it's used
  for CORS
- Set `NODE_ENV=production` in `server/.env` (already the default in the
  Dockerfile) — this enables `trust proxy`, secure cookies, and combined
  request logging

## Screenshots

_Add screenshots of the landing page, dashboard, editor, and AI review panel here
before publishing to GitHub — e.g. `docs/screenshots/dashboard.png`._

## Future Scope

Ideas for extending this project further:

- **AI Refactoring & Code Comparison** — generate an optimized version of the
  submitted code with a diff viewer, building on the existing Gemini integration
- **AI Test Case Generator** — normal/edge/corner/stress cases for a given problem
- **Execution Trace** — step-by-step variable state visualization
- **Admin Panel** — user management and moderation, built on the existing
  `User`/`Analysis` models
- **Mini Coding Challenges** — auto-generate a practice problem from submitted code
- **Learning Roadmap** — recommend topics to study based on recurring mistakes
  across a user's history

---

Built by a second-year CS student. Contributions and forks welcome.
