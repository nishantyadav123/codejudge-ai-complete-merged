const mongoose = require('mongoose');
const { SUPPORTED_LANGUAGES } = require('../config/constants');

/**
 * Represents one "run + review" of a code submission. Created whenever
 * a user analyzes code via Gemini (see analysisController.js) — the
 * Judge0 execution result is attached alongside it when available, so
 * a single document captures both "did it run" and "was it good code".
 */
const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
      default: 'Untitled Submission',
    },
    language: {
      type: String,
      enum: SUPPORTED_LANGUAGES,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },

    // ---- Judge0 execution result (Phase 6) ----
    execution: {
      status: { type: String, default: null }, // e.g. "Accepted", "Runtime Error"
      stdout: { type: String, default: '' },
      stderr: { type: String, default: '' },
      timeMs: { type: Number, default: null },
      memoryKb: { type: Number, default: null },
    },

    // ---- Gemini AI review result (Phase 7) ----
    review: {
      score: { type: Number, min: 0, max: 100, default: null },
      raw: { type: mongoose.Schema.Types.Mixed, default: null }, // full structured JSON
    },

    isBookmarked: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

// Powers "recent analyses" and date-range aggregations efficiently
analysisSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
