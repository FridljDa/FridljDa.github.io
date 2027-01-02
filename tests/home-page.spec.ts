import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test('the first screen says what I do and how to reach me, with the chat closed', async ({ page }) => {
    await page.goto('/');
    const home = page.locator('#home');
    const contact = home.getByRole('link', { name: 'Message me on LinkedIn' });
    await expect(contact).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\/in\//);
    await expect(contact).toBeInViewport();
    await expect(home.getByRole('link', { name: 'Résumé (PDF)' })).toBeInViewport();
    await expect(home.getByRole('link', { name: 'customer-support system' })).toHaveAttribute('href', '/post/first-level-support-automation');
    await expect(page.getByRole('button', { name: 'Open chat' })).toBeVisible();
    await expect(page.getByTestId('chat-consent-panel')).toHaveCount(0);

    const panel = await home.boundingBox();
    expect(panel!.y + panel!.height).toBeLessThan(page.viewportSize()!.height);
  });

  test('featured posts are pinned in order and not repeated below', async ({ page }) => {
    await page.goto('/');
    const featured = page.locator('#featured a[href^="/post/"] h3');
    await expect(featured).toHaveText([/The Missing Test Suite/, /Workflow or Agent/, /Made the Forecast Worse/]);
    for (const title of await featured.allTextContents()) {
      await expect(page.locator('#posts h3', { hasText: title })).toHaveCount(0);
    }
  });

  test('experience opens from short to full', async ({ page, request }) => {
    await page.goto('/');
    const experience = page.locator('#experience');
    const full = experience.getByText('86.6% reviewer approval');
    await expect(full).toBeHidden();
    await experience.getByText('More detail').first().click();
    await expect(full).toBeVisible();
    expect(await (await request.get('/index.md')).text()).toContain('86.6% reviewer approval');
  });
});
