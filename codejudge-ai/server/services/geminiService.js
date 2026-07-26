const axios = require('axios');

/**
 * Wrapper around Google's Gemini API (generateContent) that asks for a
 * single, strictly-shaped JSON object analyzing a code submission. We
 * push the schema into the prompt AND set responseMimeType to
 * "application/json" (supported on 1.5+ models) so Gemini's own JSON
 * mode does the heavy lifting instead of us regex-scraping markdown
 * fences out of a text reply.
 */

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const REQUEST_TIMEOUT_MS = 30000;

// Every array/object field the frontend expects to exist, so a
// partially-filled model response never causes `undefined.map()` in
// the UI. normalizeReview() below fills in any gaps against this.
const EMPTY_REVIEW = {
  score: 0,
  summary: '',
  syntaxErrors: [],
  runtimeErrors: [],
  logicalErrors: [],
  codeSmells: [],
  readability: { score: 0, feedback: '' },
  naming: { score: 0, feedback: '' },
  performance: { score: 0, feedback: '' },
  security: { score: 0, feedback: '', issues: [] },
  timeComplexity: 'Unknown',
  spaceComplexity: 'Unknown',
  missingEdgeCases: [],
  interviewReadiness: { score: 0, feedback: '' },
  suggestions: [],
  commonMistakes: [],
  interviewQuestions: [],
  practiceQuestions: [],
};

function buildPrompt({ language, code, executionContext }) {
  return `You are a senior software engineer and interview coach reviewing a student's code submission.

Analyze the following ${language} code and respond with ONLY a single JSON object — no markdown fences, no commentary before or after it. Match this exact shape and field names:

{
  "score": <integer 0-100, overall code quality>,
  "summary": "<2-3 sentence plain-English summary of the code's quality>",
  "syntaxErrors": [{ "line": <int or null>, "message": "<string>", "why": "<why this happens>", "fix": "<how to fix it>" }],
  "runtimeErrors": [{ "line": <int or null>, "message": "<string>", "why": "<string>", "fix": "<string>" }],
  "logicalErrors": [{ "line": <int or null>, "message": "<string>", "why": "<string>", "fix": "<string>" }],
  "codeSmells": ["<short description>", ...],
  "readability": { "score": <0-100>, "feedback": "<string>" },
  "naming": { "score": <0-100>, "feedback": "<string>" },
  "performance": { "score": <0-100>, "feedback": "<string>" },
  "security": { "score": <0-100>, "feedback": "<string>", "issues": ["<string>", ...] },
  "timeComplexity": "<e.g. O(n log n), with one line of reasoning>",
  "spaceComplexity": "<e.g. O(n), with one line of reasoning>",
  "missingEdgeCases": ["<edge case the code doesn't handle>", ...],
  "interviewReadiness": { "score": <0-100>, "feedback": "<how ready this solution would be in a technical interview>" },
  "suggestions": ["<concrete, professional improvement suggestion>", ...],
  "commonMistakes": ["<a common mistake beginners make related to this kind of code>", ...],
  "interviewQuestions": ["<an interview question this code/topic could lead to>", ...],
  "practiceQuestions": ["<a practice problem to strengthen this skill>", ...]
}

Rules:
- If there are no errors of a given type, return an empty array for it — do not invent errors.
- Line numbers are 1-indexed and should refer to the code below. Use null if not line-specific.
- Keep every "feedback"/"message"/"why"/"fix" string concise (1-2 sentences).
- Provide 2-4 items for list fields where relevant; fewer is fine if there's genuinely less to say.
- This is for a second-year CS student — be constructive and educational, not harsh.

${executionContext ? `Execution context from the last run (for reference, may be empty):\n${executionContext}\n` : ''}
Language: ${language}

Code:
\`\`\`${language}
${code}
\`\`\``;
}

function buildHeaders() {
  return { 'Content-Type': 'application/json' };
}

/**
 * Requests a structured review of a code snippet.
 * @returns {Promise<Object>} normalized review object (see EMPTY_REVIEW shape)
 */
async function reviewCode({ language, code, executionContext = '' }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add a valid key to server/.env to enable AI code review.'
    );
    err.statusCode = 503;
    throw err;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const prompt = buildPrompt({ language, code, executionContext });

  let response;
  try {
    response = await axios.post(
      `${BASE_URL}/models/${model}:generateContent?key=${apiKey}`,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      },
      { headers: buildHeaders(), timeout: REQUEST_TIMEOUT_MS }
    );
  } catch (error) {
    throw translateGeminiError(error);
  }

  const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    const blockReason = response.data?.promptFeedback?.blockReason;
    const err = new Error(
      blockReason
        ? `Gemini declined to review this submission (${blockReason}).`
        : 'Gemini returned an empty response. Please try again.'
    );
    err.statusCode = 502;
    throw err;
  }

  let parsed;
  try {
    parsed = JSON.parse(stripMarkdownFence(rawText));
  } catch (parseError) {
    const err = new Error('Gemini returned a response that could not be parsed as JSON.');
    err.statusCode = 502;
    throw err;
  }

  return normalizeReview(parsed);
}

// Belt-and-suspenders: even with responseMimeType set, occasionally a
// model wraps its JSON in ```json fences anyway. Strip them if present.
function stripMarkdownFence(text) {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1] : trimmed;
}

// Fills in any fields the model omitted so the frontend never has to
// defensively check for undefined arrays/objects.
function normalizeReview(parsed) {
  const arr = (val) => (Array.isArray(val) ? val : []);
  const metric = (val) => ({
    score: clampScore(val?.score),
    feedback: typeof val?.feedback === 'string' ? val.feedback : '',
  });

  return {
    score: clampScore(parsed.score),
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    syntaxErrors: arr(parsed.syntaxErrors),
    runtimeErrors: arr(parsed.runtimeErrors),
    logicalErrors: arr(parsed.logicalErrors),
    codeSmells: arr(parsed.codeSmells),
    readability: metric(parsed.readability),
    naming: metric(parsed.naming),
    performance: metric(parsed.performance),
    security: {
      ...metric(parsed.security),
      issues: arr(parsed.security?.issues),
    },
    timeComplexity: parsed.timeComplexity || EMPTY_REVIEW.timeComplexity,
    spaceComplexity: parsed.spaceComplexity || EMPTY_REVIEW.spaceComplexity,
    missingEdgeCases: arr(parsed.missingEdgeCases),
    interviewReadiness: metric(parsed.interviewReadiness),
    suggestions: arr(parsed.suggestions),
    commonMistakes: arr(parsed.commonMistakes),
    interviewQuestions: arr(parsed.interviewQuestions),
    practiceQuestions: arr(parsed.practiceQuestions),
  };
}

function clampScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function translateGeminiError(error) {
  const apiMessage = error.response?.data?.error?.message;
  const status = error.response?.status;

  if (status === 400 && apiMessage?.toLowerCase().includes('api key')) {
    const err = new Error('Gemini rejected the configured API key. Check GEMINI_API_KEY.');
    err.statusCode = 502;
    return err;
  }

  if (status === 429) {
    const err = new Error('Gemini rate limit reached. Please wait a moment and try again.');
    err.statusCode = 429;
    return err;
  }

  const err = new Error(
    apiMessage || `Could not reach the Gemini AI service. ${error.message}`
  );
  err.statusCode = status && status < 500 ? 502 : 503;
  return err;
}

module.exports = { reviewCode, EMPTY_REVIEW };
