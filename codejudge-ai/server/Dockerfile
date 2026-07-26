# ---- CodeJudge AI — Backend Dockerfile ----
# Single-stage is enough here: there's no compile step for plain Node/Express,
# so a multi-stage build wouldn't save anything a good .dockerignore doesn't
# already handle.

FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

# Copy manifests first so `npm ci` is only re-run when dependencies
# actually change, not on every source file edit (Docker layer caching).
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Judge0/Gemini responses and multer uploads never touch this folder in
# normal operation, but the app expects it to exist.
RUN mkdir -p uploads

EXPOSE 5000

# Hits the same /api/health route the app already exposes — busybox's
# wget (bundled with Alpine) is enough for a liveness probe, no need to
# add curl just for this.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

CMD ["node", "server.js"]
