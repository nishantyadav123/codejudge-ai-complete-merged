const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');

const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

// Running behind the nginx container (or any reverse proxy/load
// balancer) in production — without this, express-rate-limit and any
// `req.ip` usage would see the proxy's IP for every request instead of
// the real client, and `secure` cookies would never be set correctly
// behind TLS-terminating proxies.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// ------------------------------------------------------------------
// Security middleware
// ------------------------------------------------------------------
app.use(helmet());
app.use(mongoSanitize()); // strips $ and . from req.body/query/params
app.use(xss()); // sanitizes user input from malicious HTML/JS

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// ------------------------------------------------------------------
// Core middleware
// ------------------------------------------------------------------
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 'combined' includes response status/size/referrer, which is more
// useful once logs are being collected from a container than dev's
// terse one-liner — but dev's shorter format is easier to read locally.
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use('/uploads', express.static('uploads'));

// ------------------------------------------------------------------
// Health check
// ------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CodeJudge AI API is running',
    timestamp: new Date().toISOString(),
  });
});

// ------------------------------------------------------------------
// Routes (mounted progressively as each phase is built)
// ------------------------------------------------------------------
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/execution', require('./routes/executionRoutes')); // Phase 6: Judge0
app.use('/api/analysis', require('./routes/analysisRoutes'));   // Phase 7: Gemini AI
app.use('/api/history', require('./routes/historyRoutes'));      // Phase 8: History/Bookmarks
app.use('/api/reports', require('./routes/reportRoutes'));       // Phase 9: PDF Reports
// app.use('/api/admin', require('./routes/adminRoutes'));          // Not built — see README "Future Scope"

// ------------------------------------------------------------------
// Error handling (must be last)
// ------------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
