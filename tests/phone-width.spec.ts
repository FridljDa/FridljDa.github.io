import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';

const posts = readdirSync('src/content/blog')
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => `/post/${f.replace(/\.mdx$/, '')}`);

test.describe('No page is wider than a phone', () => {
  for (const url of ['/', '/posts', '/privacy', ...posts]) {
    test(url, async ({ page }, testInfo) => {
      test.skip(!['iPhone 13', 'Pixel 5'].includes(testInfo.project.name), 'Phones only');
      await page.goto(url);
      // A table or code line that is too wide: wrap the table in <div className="table-scroll">.
      const extra = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await expect.poll(extra).toBeLessThanOrEqual(0);
    });
  }
});
