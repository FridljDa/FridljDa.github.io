import { test, expect, type Page } from '@playwright/test';

// Mermaid measures the boxes while it draws. If their position is in
// transition at that moment, it measures the wrong place, and the diagram ends
// up tiny or scattered over an oversized area (see global.css).
const posts = ['langfuse-monitoring-eval-self-improvement', 'snakemake-ticket-analysis-pipeline'];

async function viewBoxes(page: Page, post: string, reducedMotion: 'reduce' | 'no-preference') {
  await page.emulateMedia({ reducedMotion });
  await page.goto(`/post/${post}`);
  // A direct child: while Mermaid still measures, the drawing is nested deeper
  await expect(page.locator('.mermaid-chart > .mermaid > svg').first()).toBeVisible();
  await expect(page.locator('.mermaid-chart > .mermaid:not(:has(> svg))')).toHaveCount(0);
  return page
    .locator('.mermaid-chart > .mermaid > svg')
    .evaluateAll((svgs) => svgs.map((svg) => svg.getAttribute('viewBox')!.split(' ').map(Number)));
}

for (const post of posts) {
  test(`diagrams in ${post} are drawn the same under reduced motion`, async ({ page }) => {
    const normal = await viewBoxes(page, post, 'no-preference');
    const reduced = await viewBoxes(page, post, 'reduce');

    expect(reduced).toHaveLength(normal.length);
    normal.forEach((viewBox, diagram) =>
      viewBox.forEach((value, i) => {
        expect(Math.abs(reduced[diagram][i] - value), `${reduced[diagram]} vs ${viewBox}`).toBeLessThan(5);
      }),
    );
  });
}
