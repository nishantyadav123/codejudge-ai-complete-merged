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

function normalizeEnvValue(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed || trimmed.startsWith('your_')) {
    return undefined;
  }
  return trimmed;
}

const CONFIGURED_BASE_URL = normalizeEnvValue(process.env.JUDGE0_API_URL);
const RAPIDAPI_HOST = normalizeEnvValue(process.env.JUDGE0_API_HOST);
const RAPIDAPI_KEY = normalizeEnvValue(process.env.JUDGE0_API_KEY);

const useRapidApi = Boolean(
  CONFIGURED_BASE_URL?.includes('rapidapi.com') && RAPIDAPI_KEY
);

const BASE_URL = (
  useRapidApi
    ? CONFIGURED_BASE_URL
    : CONFIGURED_BASE_URL && !CONFIGURED_BASE_URL.includes('rapidapi.com')
    ? CONFIGURED_BASE_URL
    : 'https://ce.judge0.com'
)
  .trim()
  .replace(/\/+$/, '');
const POLL_INTERVAL_MS = 1000;
const MAX_POLL_ATTEMPTS = 15; // ~15s ceiling before we give up and report a timeout
const REQUEST_TIMEOUT_MS = 10000;

// Judge0 "in queue" (1) and "processing" (2) mean the submission isn't
// finished yet. Anything >= 3 is a terminal state (accepted, wrong
// answer, error, timeout, etc).
const PENDING_STATUS_IDS = new Set([1, 2]);

function isRapidApiConfigured() {
  return BASE_URL.includes('rapidapi.com') || RAPIDAPI_HOST?.includes('rapidapi.com');
}

function buildHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (useRapidApi) {
    headers['X-RapidAPI-Key'] = RAPIDAPI_KEY;
    headers['X-RapidAPI-Host'] = RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com';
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
    console.error('[Judge0 submit error]', {
      url: `${BASE_URL}/submissions`,
      status: error.response?.status,
      responseData: error.response?.data,
      message: error.message,
    });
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
      console.error('[Judge0 poll error]', {
        url: `${BASE_URL}/submissions/${token}`,
        status: error.response?.status,
        responseData: error.response?.data,
        message: error.message,
      });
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
  const rapidApiMessage =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.response?.data?.details ||
    error.response?.data?.detail;

  let message = rapidApiMessage
    ? `Judge0 error while trying to ${stage} code: ${rapidApiMessage}`
    : `Could not reach the Judge0 code execution service while trying to ${stage} code. ${error.message}`;

  if (rapidApiMessage?.toLowerCase().includes('subscribed')) {
    message +=
      ' Please verify your RapidAPI Judge0 CE subscription, ensure JUDGE0_API_KEY is correct, and confirm JUDGE0_API_HOST matches the RapidAPI host.';
  }

  if (error.response?.status === 401 || error.response?.status === 403) {
    message += ' Authentication failed. Check your JUDGE0_API_KEY and JUDGE0_API_HOST settings.';
  }

  if (error.code === 'ECONNABORTED') {
    message = `Judge0 request timed out while trying to ${stage} code. ${error.message}`;
  }

  const wrapped = new Error(message);
  wrapped.statusCode =
    error.response?.status || (error.code === 'ECONNABORTED' ? 504 : 503);
  return wrapped;
}

module.exports = { executeCode };
