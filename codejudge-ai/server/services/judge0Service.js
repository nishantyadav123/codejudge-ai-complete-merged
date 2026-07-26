const axios = require('axios');

/**
 * Thin wrapper around the Judge0 REST API. Works against both the
 * hosted RapidAPI plan (X-RapidAPI-* headers, set JUDGE0_API_KEY) and a
 * self-hosted / community Judge0 instance (no key needed) — whichever
 * the .env points at.
 *
 * We use the classic submit-then-poll flow (`wait=false`) rather than
 * Judge0's synchronous `wait=true` mode. RapidAPI's free tier can be
 * slow/queued under load, and polling lets us enforce our own timeout
 * instead of the request just hanging.
 */

const BASE_URL = (process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com').replace(
  /\/+$/,
  ''
);

const POLL_INTERVAL_MS = 1000;
const MAX_POLL_ATTEMPTS = 15; // ~15s ceiling before we give up and report a timeout
const REQUEST_TIMEOUT_MS = 10000;

// Judge0 "in queue" (1) and "processing" (2) mean the submission isn't
// finished yet. Anything >= 3 is a terminal state (accepted, wrong
// answer, error, timeout, etc).
const PENDING_STATUS_IDS = new Set([1, 2]);

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' };

  // Only present when using RapidAPI's hosted Judge0 — a self-hosted
  // instance typically needs no auth at all.
  if (process.env.JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
    headers['X-RapidAPI-Host'] = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
  }

  return headers;
}

const client = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
});

const toBase64 = (str = '') => Buffer.from(str, 'utf-8').toString('base64');
const fromBase64 = (str) => (str ? Buffer.from(str, 'base64').toString('utf-8') : '');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Submits source code for compilation/execution and waits (via polling)
 * for a final verdict.
 *
 * @param {Object} params
 * @param {number} params.languageId  Judge0 language ID (see config/constants.js)
 * @param {string} params.sourceCode
 * @param {string} [params.stdin]
 * @returns {Promise<{
 *   statusId: number, status: string, stdout: string, stderr: string,
 *   compileOutput: string, timeMs: number|null, memoryKb: number|null,
 *   exitCode: number|null
 * }>}
 */
async function executeCode({ languageId, sourceCode, stdin = '' }) {
  const token = await createSubmission({ languageId, sourceCode, stdin });
  return pollSubmission(token);
}

async function createSubmission({ languageId, sourceCode, stdin }) {
  try {
    const { data } = await client.post(
      '/submissions?base64_encoded=true&wait=false',
      {
        language_id: languageId,
        source_code: toBase64(sourceCode),
        stdin: toBase64(stdin),
      },
      { headers: buildHeaders() }
    );

    if (!data?.token) {
      throw new Error('Judge0 did not return a submission token.');
    }

    return data.token;
  } catch (error) {
    throw translateJudge0Error(error, 'submit');
  }
}

async function pollSubmission(token) {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    let result;
    try {
      const { data } = await client.get(`/submissions/${token}`, {
        params: {
          base64_encoded: true,
          fields: 'status,stdout,stderr,compile_output,message,time,memory,exit_code',
        },
        headers: buildHeaders(),
      });
      result = data;
    } catch (error) {
      throw translateJudge0Error(error, 'poll');
    }

    const statusId = result.status?.id;

    if (!PENDING_STATUS_IDS.has(statusId)) {
      return {
        statusId,
        status: result.status?.description || 'Unknown',
        stdout: fromBase64(result.stdout),
        stderr: fromBase64(result.stderr),
        compileOutput: fromBase64(result.compile_output),
        timeMs: result.time ? Math.round(parseFloat(result.time) * 1000) : null,
        memoryKb: result.memory ?? null,
        exitCode: result.exit_code ?? null,
      };
    }

    await sleep(POLL_INTERVAL_MS);
  }

  const timeoutError = new Error(
    'Judge0 took too long to respond. The judging queue may be busy — please try again.'
  );
  timeoutError.statusCode = 504;
  throw timeoutError;
}

function translateJudge0Error(error, stage) {
  // Surface Judge0/RapidAPI's own error message when present so
  // misconfiguration (bad key, wrong host) is easy to diagnose.
  const rapidApiMessage = error.response?.data?.message || error.response?.data?.error;
  const wrapped = new Error(
    rapidApiMessage ||
      `Could not reach the Judge0 code execution service while trying to ${stage} code. ${error.message}`
  );
  wrapped.statusCode = error.response?.status && error.response.status < 500 ? 502 : 503;
  return wrapped;
}

module.exports = { executeCode };
