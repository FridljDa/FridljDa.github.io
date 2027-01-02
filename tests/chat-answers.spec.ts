import { randomInt } from 'node:crypto';
import { test, expect, type APIRequestContext } from '@playwright/test';
import { expandChatAndAcceptConsent } from './helpers/chat';
import { QUESTIONS_PER_VISITOR } from '../src/utils/visitor-quota';

/**
 * The chat from the browser to the model, against scripts/fake-gemini.mjs. Skipped
 * when the server doesn't use the fake, so that these never use up the real quota.
 */
test.describe('Chat answers', () => {
  test.beforeEach(async ({ baseURL, request }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Server-side functionality, only needs desktop testing');
    test.skip(!/^http:\/\/localhost[:/]/.test(baseURL ?? ''), 'Never against the live site');
    const fake = (await request.get('/api/chat')).headers()['x-fake-gemini'];
    // In CI a missing fake is a mistake, not a reason to skip
    test.skip(!fake && !process.env.CI, 'Start the server with npm run dev:fake');
    expect(fake).toBe('true');
  });

  // A new visitor for each test: an address nobody has, from the range for benchmarks
  const newVisitor = () => ({ 'cf-connecting-ip': `198.18.${randomInt(256)}.${randomInt(256)}` });
  const ask = (request: APIRequestContext, headers: Record<string, string>) =>
    request.post('/api/chat', { headers, data: { messages: [{ role: 'user', content: 'Hello' }] } });

  test('a question gets its answer, and the count goes down', async ({ page }) => {
    const visitor = newVisitor();
    await page.route('/api/chat', (route) => route.continue({ headers: { ...route.request().headers(), ...visitor } }));
    await page.goto('/');
    await expandChatAndAcceptConsent(page);
    await page.locator('#chat-input').fill('Where does Daniel work?');
    await page.locator('#chat-input').press('Enter');
    await expect(page.getByText('Fake answer to: Where does Daniel work?')).toBeVisible();
    await expect(page.getByTestId('chat-quota')).toHaveText(`${QUESTIONS_PER_VISITOR - 1} questions left today`);
  });

  test('a visitor cannot ask more than the limit, even all at once', async ({ request }) => {
    const visitor = newVisitor();
    const answers = await Promise.all(Array.from({ length: QUESTIONS_PER_VISITOR + 2 }, () => ask(request, visitor)));
    expect(answers.filter((a) => a.status() === 200)).toHaveLength(QUESTIONS_PER_VISITOR);
    expect(answers.filter((a) => a.status() === 429)).toHaveLength(2);
    expect(await (await request.get('/api/chat', { headers: visitor })).json()).toMatchObject({ remaining: 0, exhausted: true });

    expect((await ask(request, newVisitor())).status()).toBe(200);
  });
});
