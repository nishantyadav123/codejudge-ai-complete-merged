const asyncHandler = require('express-async-handler');
const judge0Service = require('../services/judge0Service');
const { JUDGE0_LANGUAGE_IDS, XP_RULES } = require('../config/constants');
const { awardXp, touchStreak } = require('../utils/gamification');

// Judge0 status ID 3 == "Accepted". Everything else (wrong answer,
// compile error, runtime error, TLE, ...) is treated as "not accepted"
// for the purposes of the UI's status pill color.
const ACCEPTED_STATUS_ID = 3;

// @desc    Execute a code snippet against Judge0 and return the result
// @route   POST /api/execution/run
// @access  Private
const runCode = asyncHandler(async (req, res) => {
  const { language, code, stdin = '' } = req.body;

  const languageId = JUDGE0_LANGUAGE_IDS[language];
  if (!languageId) {
    res.status(400);
    throw new Error(`Unsupported language: ${language}`);
  }

  const result = await judge0Service.executeCode({
    languageId,
    sourceCode: code,
    stdin,
  });

  // Small XP nudge for actually running code, plus streak tracking —
  // keeps the dashboard's gamification widgets alive without waiting
  // for the (heavier) Gemini analyze action in Phase 7.
  const user = req.user;
  awardXp(user, XP_RULES.CODE_RUN);
  touchStreak(user);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Code executed successfully',
    result: {
      status: result.status,
      isAccepted: result.statusId === ACCEPTED_STATUS_ID,
      stdout: result.stdout,
      stderr: result.stderr,
      compileOutput: result.compileOutput,
      timeMs: result.timeMs,
      memoryKb: result.memoryKb,
      exitCode: result.exitCode,
    },
    gamification: {
      xp: user.xp,
      level: user.level,
      currentStreak: user.currentStreak,
    },
  });
});

module.exports = { runCode };
