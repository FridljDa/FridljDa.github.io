/**
 * Runs a command with a fake Gemini next to it, so that the chat works without
 * an API key and without using up the real quota:
 *
 *   npm run dev:fake                              the dev server
 *   node scripts/fake-gemini.mjs npm run preview  the build, as in CI
 *
 * The chat's own code runs unchanged: @google/genai sends its requests to
 * GOOGLE_GEMINI_BASE_URL. Every question is answered with "Fake answer to: ...".
 * One containing [quota] is refused as Gemini does once a day's quota is used up,
 * which also marks the models as used up until the server restarts.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';

const quotaError = {
  error: {
    code: 429,
    status: 'RESOURCE_EXHAUSTED',
    message: 'You exceeded your current quota',
    details: [
      {
        '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
        violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', quotaValue: '20' }],
      },
    ],
  },
};

const server = createServer(async (request, response) => {
  let body = '';
  for await (const chunk of request) body += chunk;
  const question = JSON.parse(body).contents.at(-1).parts[0].text;

  if (question.includes('[quota]')) {
    response.writeHead(429, { 'Content-Type': 'application/json' });
    return response.end(JSON.stringify(quotaError));
  }
  response.writeHead(200, { 'Content-Type': 'text/event-stream' });
  // In two parts, as a real answer arrives in several
  for (const text of ['Fake answer to: ', question]) {
    response.write(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text }] } }] })}\n\n`);
  }
  response.end();
});

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('Usage: node scripts/fake-gemini.mjs <command> [arguments]');
  process.exit(1);
}

server.on('error', (error) => {
  console.error(`The fake Gemini can't start: ${error.message}`);
  process.exit(1);
});
// Any free port, so that several can run at once
server.listen(0, '127.0.0.1', () => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    env: { ...process.env, GEMINI_API_KEY: 'fake', GOOGLE_GEMINI_BASE_URL: `http://127.0.0.1:${server.address().port}` },
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
  child.on('exit', (code) => process.exit(code ?? 0));
});
