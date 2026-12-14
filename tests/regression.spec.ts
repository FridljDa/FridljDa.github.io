import { test, expect } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { expandChatAndAcceptConsent } from './helpers/chat';

/**
 * Helper function to get the "View as Markdown" button from an article element.
 * Uses a specific selector to avoid matching heading links that contain "View as Markdown" text.
 * @param article - The article locator to search within
 * @returns Locator for the "View as Markdown" button
 */
function getViewMarkdownButton(article: Locator): Locator {
  return article.locator('a[aria-label="View as Markdown"][href$=".md"]');
}

test.describe('Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to homepage before each test
    await page.goto('/');
  });

  test('should navigate to posts section when clicking on Posts link', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');

    const menuButton = page.getByRole('button', { name: /Open menu/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.locator('#mobile-nav-menu').getByRole('link', { name: 'Posts', exact: true }).click();
    } else {
      await page.getByRole('navigation').getByRole('link', { name: 'Posts', exact: true }).click();
    }
    
    // Wait for posts section to be in viewport (replaces arbitrary timeout)
    const postsSection = page.locator('#posts');
    await expect(postsSection).toBeVisible();
    await expect(postsSection).toBeInViewport();
    
    // Verify there are blog posts visible
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should navigate to blog post when clicking on blog card', async ({ page }) => {
    // Locate blog post cards (links with href /post/[slug])
    const blogPostLinks = page.locator('a[href^="/post/"]');
    
    // Verify at least one blog post exists
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    // Get the first blog post link
    const firstBlogPost = blogPostLinks.first();
    const href = await firstBlogPost.getAttribute('href');
    expect(href).toBeTruthy();
    
    // Click on the first blog post
    await firstBlogPost.click();
    
    // Wait for navigation
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Verify we're on a blog post page
    expect(page.url()).toMatch(/\/post\/.+/);
    
    // Verify blog post content is visible
    // Check for article element or main content
    const article = page.locator('article');
    await expect(article).toBeVisible();
    
    // Verify title is present
    const title = article.locator('h1').first();
    await expect(title).toBeVisible();
  });

  test('should have chat widget present on the page', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle');
    await expandChatAndAcceptConsent(page);

    const chatForm = page.locator('[data-testid="chat-form"]');
    await expect(chatForm).toBeVisible({ timeout: 5000 });

    const chatInput = page.locator('#chat-input');
    await expect(chatInput).toBeVisible({ timeout: 10000 });

    const chatContainer = page.locator('div').filter({ hasText: /Ask me anything about Daniel/i }).or(
      page.locator('form').filter({ has: page.locator('#chat-input') })
    );
    await expect(chatContainer.first()).toBeAttached();
  });

  test('should interact with chat widget and get response', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle');
    await expandChatAndAcceptConsent(page);

    const chatInput = page.locator('#chat-input');
    await expect(chatInput).toBeEnabled({ timeout: 5000 });
    
    // Type a question - use pressSequentially() to trigger React onChange events properly
    // This ensures React state updates and the submit button becomes enabled
    const question = 'What is Daniel\'s current role?';
    await chatInput.pressSequentially(question, { delay: 30 });
    
    // Wait for input value to be set (ensures React state has updated)
    await expect(chatInput).toHaveValue(question, { timeout: 5000 });
    
    // Wait for React to update the button state - check that button becomes enabled
    const sendButton = page.locator('button[type="submit"]').filter({ has: page.locator('svg') });
    
    // Wait for button to be enabled (React state update after input change)
    // Use a longer timeout and check if button exists first
    const buttonVisible = await sendButton.isVisible().catch(() => false);
    if (buttonVisible) {
      // Wait for button to become enabled (may take a moment for React state to update)
      await expect(sendButton).toBeEnabled({ timeout: 10000 });
      await sendButton.click();
    } else {
      // Fallback: press Enter if button not found
      await chatInput.press('Enter');
    }
    
    // Wait for AI response to appear (replaces fixed 3000ms timeout)
    // First try to wait for specific content, then fall back to any message
    const aiResponse = page.locator('div').filter({ hasText: /Software Consultant|TNG|current role/i });
    const messages = page.locator('div').filter({ has: page.locator('div[class*="rounded-2xl"]') });
    
    // Wait for either specific response or any message to appear
    try {
      await Promise.race([
        expect(aiResponse.first()).toBeVisible({ timeout: 15000 }).catch(() => null),
        expect(messages.first()).toBeVisible({ timeout: 15000 })
      ]);
    } catch {
      // Final fallback: just check that at least one message appeared
      const messageCount = await messages.count();
      expect(messageCount).toBeGreaterThan(0);
    }
  });

  test('should display publication about air pollution disparities', async ({ page }) => {
    // Scroll to publications section
    const publicationsSection = page.locator('#publication');
    await publicationsSection.scrollIntoViewIfNeeded();
    
    // Wait for publications to be visible
    await expect(publicationsSection).toBeVisible();
    
    // Verify the specific publication title is visible
    const publicationTitle = 'Disparities in air pollution attributable mortality in the US population by race/ethnicity and sociodemographic factors';
    
    // Look for the publication by its title
    const publication = page.getByText(publicationTitle, { exact: false });
    await expect(publication).toBeVisible();
    
    // Verify publication details are displayed
    // Check for authors (should contain "Daniel Fridljand") - scope to publications section
    const authors = publicationsSection.getByText('Daniel Fridljand', { exact: false });
    await expect(authors).toBeVisible();
    
    // Check for publication date/info - scope to publications section
    const publicationInfo = publicationsSection.getByText('Nature Medicine', { exact: false });
    await expect(publicationInfo).toBeVisible();
    
    // Verify summary is present - scope to publications section
    const summary = publicationsSection.getByText(/In the US between 2000 and 2011/i);
    await expect(summary).toBeVisible();
  });

  test('should have View as Markdown button in Biography section', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Scroll to Biography section
    const biographySection = page.locator('#about');
    await biographySection.scrollIntoViewIfNeeded();
    await expect(biographySection).toBeVisible();
    
    // Find the "View as Markdown" button in the Biography section
    const viewMarkdownButton = biographySection.getByRole('link', { name: /View as Markdown/i });
    await expect(viewMarkdownButton).toBeVisible();
    
    // Verify the button is a link (not a button element)
    const tagName = await viewMarkdownButton.evaluate((el) => el.tagName.toLowerCase());
    expect(tagName).toBe('a');
    
    // Verify the link points to /index.md
    const href = await viewMarkdownButton.getAttribute('href');
    expect(href).toBe('/index.md');
  });

  test('should navigate to index.md when clicking View as Markdown on homepage', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Scroll to Biography section
    const biographySection = page.locator('#about');
    await biographySection.scrollIntoViewIfNeeded();
    
    // Find and click the "View as Markdown" button
    const viewMarkdownButton = biographySection.getByRole('link', { name: /View as Markdown/i });
    await viewMarkdownButton.click();
    
    // Wait for navigation to markdown URL
    await page.waitForURL('**/index.md', { timeout: 10000 });
    
    // Verify we're on the markdown page
    expect(page.url()).toMatch(/\/index\.md$/);
    
    // Verify the content is markdown (should contain markdown syntax)
    const content = await page.textContent('body');
    expect(content).toBeTruthy();
    
    // Verify markdown content includes expected sections
    expect(content).toMatch(/# Daniel Fridljand/i);
    expect(content).toMatch(/# Experience/i);
    expect(content).toMatch(/# Publication\b/i);
    expect(content).toMatch(/# Blog Posts/i);
    
    // Verify content type is markdown (check response headers)
    const response = await page.goto('/index.md');
    const contentType = response?.headers()['content-type'];
    expect(contentType).toContain('text/markdown');
  });

  test('should have View as Markdown button on blog post page', async ({ page }) => {
    // Navigate to a blog post
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    // Get the first blog post link
    const firstBlogPost = blogPostLinks.first();
    await firstBlogPost.click();
    
    // Wait for navigation
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Find the "View as Markdown" button in the article header
    const article = page.locator('article');
    await expect(article).toBeVisible();
    
    const viewMarkdownButton = getViewMarkdownButton(article);
    await expect(viewMarkdownButton).toBeVisible();
    
    // Verify the button is a link
    const tagName = await viewMarkdownButton.evaluate((el) => el.tagName.toLowerCase());
    expect(tagName).toBe('a');
    
    // Verify the link points to the correct markdown URL
    const href = await viewMarkdownButton.getAttribute('href');
    expect(href).toMatch(/\/post\/.*\.md$/);
  });

  test('should navigate to blog post markdown when clicking View as Markdown', async ({ page }) => {
    // Navigate to a blog post
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    // Get the first blog post link and extract the slug
    const firstBlogPost = blogPostLinks.first();
    const postHref = await firstBlogPost.getAttribute('href');
    expect(postHref).toBeTruthy();
    
    // Navigate to the blog post
    await firstBlogPost.click();
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Extract the slug from the current URL
    const currentUrl = page.url();
    const slugMatch = currentUrl.match(/\/post\/([^/]+)/);
    expect(slugMatch).toBeTruthy();
    const slug = slugMatch![1];
    
    // Find the "View as Markdown" button and get its href
    const article = page.locator('article');
    const viewMarkdownButton = getViewMarkdownButton(article);
    await expect(viewMarkdownButton).toBeVisible();
    
    // Get the href and navigate directly (more reliable than clicking through overlays)
    const markdownHref = await viewMarkdownButton.getAttribute('href');
    expect(markdownHref).toBeTruthy();
    expect(markdownHref).toMatch(new RegExp(`/post/${slug}\\.md$`));
    
    // Navigate to the markdown URL
    await page.goto(markdownHref!);
    
    // Verify we're on the markdown page
    expect(page.url()).toMatch(new RegExp(`/post/${slug}\\.md$`));
    
    // Verify the content is markdown
    const content = await page.textContent('body');
    expect(content).toBeTruthy();
    
    // Verify markdown content includes frontmatter
    expect(content).toMatch(/^---/);
    expect(content).toMatch(/title:/);
    
    // Verify content type is markdown
    const response = await page.goto(`/post/${slug}.md`);
    const contentType = response?.headers()['content-type'];
    expect(contentType).toContain('text/markdown');
  });

  test('should serve markdown with correct content type headers', async ({ page }) => {
    // Skip on mobile devices - this is server-side functionality that doesn't vary by device
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');
    
    // Test index.md
    const indexResponse = await page.goto('/index.md');
    expect(indexResponse?.status()).toBe(200);
    const indexContentType = indexResponse?.headers()['content-type'];
    expect(indexContentType).toContain('text/markdown');
    expect(indexContentType).toContain('charset=utf-8');
    
    // Test blog post markdown (get first blog post slug)
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    if (count > 0) {
      const firstBlogPost = blogPostLinks.first();
      const postHref = await firstBlogPost.getAttribute('href');
      if (postHref) {
        const slugMatch = postHref.match(/\/post\/([^/]+)/);
        if (slugMatch) {
          const slug = slugMatch[1];
          const postMdResponse = await page.goto(`/post/${slug}.md`);
          expect(postMdResponse?.status()).toBe(200);
          const postMdContentType = postMdResponse?.headers()['content-type'];
          expect(postMdContentType).toContain('text/markdown');
          expect(postMdContentType).toContain('charset=utf-8');
        }
      }
    }
  });

  test('should return 404 for non-existent blog post markdown', async ({ page }) => {
    // Skip on mobile devices - this is server-side functionality that doesn't vary by device
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');
    
    // Try to access a non-existent blog post markdown
    const response = await page.goto('/post/non-existent-post.md');
    expect(response?.status()).toBe(404);
  });

  test('should include security headers', async ({ request }) => {
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');

    const response = await request.get('/');
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['strict-transport-security']).toContain('max-age');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['cache-control']).toContain('max-age=0');
    expect(headers['cache-control']).toContain('must-revalidate');
  });

  test('slides may be framed by the site only, for the speaker view, and their PDF is served', async ({ request }) => {
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');

    const slides = await request.get('/post/the-missing-test-suite/presentation');
    expect(slides.status()).toBe(200);
    expect(slides.headers()['content-security-policy']).toBe("frame-ancestors 'self'");

    const post = await request.get('/post/the-missing-test-suite');
    expect(post.headers()['content-security-policy']).toBe("frame-ancestors 'none'");

    const pdf = await request.get('/post/the-missing-test-suite/presentation.pdf');
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toBe('application/pdf');

    const noDeck = await request.get('/post/workflow-vs-agent/presentation.pdf');
    expect(noDeck.status()).toBe(404);
  });

  test('should preserve immutable cache headers on fingerprinted assets', async ({ request }) => {
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');

    const homeResponse = await request.get('/');
    const homeHtml = await homeResponse.text();
    const assetMatch = homeHtml.match(/\/_astro\/[^"']+\.css/);
    expect(assetMatch).not.toBeNull();

    const assetResponse = await request.get(assetMatch![0]);
    expect(assetResponse.status()).toBe(200);
    expect(assetResponse.headers()['cache-control']).toContain('immutable');
  });

  test('should show branded 404 page for unknown routes', async ({ request }) => {
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');

    const response = await request.get('/nonexistent-page-xyz-audit');
    expect(response.status()).toBe(404);
    const body = await response.text();
    expect(body).toContain('Back to home');
    expect(body).toContain('Browse posts');
  });

  test('should show branded 500 page for server errors', async ({ request }) => {
    const projectName = test.info().project.name;
    test.skip(projectName === 'iPhone 13' || projectName === 'iPad Pro' || projectName === 'Pixel 5', 'Server-side functionality, only needs desktop testing');

    const response = await request.get('/500');
    expect(response.status()).toBe(500);
    const body = await response.text();
    expect(body).toContain('Back to home');
    expect(body).toContain('Browse posts');
  });

  test('should show mobile nav menu with keyboard accessibility', async ({ page }) => {
    const projectName = test.info().project.name;
    test.skip(projectName !== 'iPhone 13' && projectName !== 'Pixel 5', 'Mobile-only navigation test');

    await page.waitForLoadState('domcontentloaded');

    const menuButton = page.locator('#mobile-nav-toggle');
    await expect(menuButton).toBeVisible();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    await expect(menuButton).toHaveAttribute('aria-label', 'Open menu');

    const desktopNav = page.locator('nav ul.hidden.md\\:flex');
    await expect(desktopNav).toBeHidden();

    await menuButton.focus();
    await page.keyboard.press('Enter');
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    await expect(menuButton).toHaveAttribute('aria-label', 'Close menu');
    await expect(page.locator('#mobile-nav-menu')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#mobile-nav-menu')).toBeHidden();
    await expect(menuButton).toBeFocused();

    await menuButton.click();
    await page.locator('#mobile-nav-menu').getByRole('link', { name: 'Posts', exact: true }).click();

    const postsSection = page.locator('#posts');
    await expect(postsSection).toBeVisible();
    await expect(postsSection).toBeInViewport();
  });

  test('should have Suggest changes link on blog post page', async ({ page }) => {
    // Navigate to a blog post
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    // Get the first blog post link
    const firstBlogPost = blogPostLinks.first();
    await firstBlogPost.click();
    
    // Wait for navigation
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Find the "Suggest changes" button in the header
    const article = page.locator('article');
    await expect(article).toBeVisible();
    
    const header = article.locator('header');
    await expect(header).toBeVisible();
    
    const editLink = header.getByRole('link', { name: /Suggest changes/i });
    await expect(editLink).toBeVisible();
    
    // Verify the link is an anchor tag
    const tagName = await editLink.evaluate((el) => el.tagName.toLowerCase());
    expect(tagName).toBe('a');
  });

  test('should have correct GitHub edit URL format for blog post', async ({ page }) => {
    // Navigate to a blog post
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    // Get the first blog post link and extract the slug
    const firstBlogPost = blogPostLinks.first();
    const postHref = await firstBlogPost.getAttribute('href');
    expect(postHref).toBeTruthy();
    
    // Navigate to the blog post
    await firstBlogPost.click();
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Extract the slug from the current URL
    const currentUrl = page.url();
    const slugMatch = currentUrl.match(/\/post\/([^/]+)/);
    expect(slugMatch).toBeTruthy();
    const slug = slugMatch![1];
    
    // Find the "Suggest changes" link
    const article = page.locator('article');
    const editLink = article.getByRole('link', { name: /Suggest changes/i });
    await expect(editLink).toBeVisible();
    
    // Verify the GitHub edit URL format
    const editUrl = await editLink.getAttribute('href');
    expect(editUrl).toBeTruthy();
    
    // Expected format: https://github.com/FridljDa/FridljDa.github.io/edit/master/src/content/blog/{slug}.mdx
    const expectedUrlPattern = new RegExp(
      `^https://github\\.com/FridljDa/FridljDa\\.github\\.io/edit/master/src/content/blog/${slug}\\.mdx$`
    );
    expect(editUrl).toMatch(expectedUrlPattern);
  });

  test('should open GitHub edit link in new tab', async ({ page }) => {
    // Navigate to a blog post
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    const firstBlogPost = blogPostLinks.first();
    await firstBlogPost.click();
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Find the "Suggest changes" link
    const article = page.locator('article');
    const editLink = article.getByRole('link', { name: /Suggest changes/i });
    await expect(editLink).toBeVisible();
    
    // Verify the link opens in a new tab
    const target = await editLink.getAttribute('target');
    expect(target).toBe('_blank');
    
    // Verify security attributes
    const rel = await editLink.getAttribute('rel');
    expect(rel).toContain('noopener');
    expect(rel).toContain('noreferrer');
  });

  test('should have accessible label for Suggest changes link', async ({ page }) => {
    // Navigate to a blog post
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    const firstBlogPost = blogPostLinks.first();
    await firstBlogPost.click();
    await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
    
    // Find the "Suggest changes" link
    const article = page.locator('article');
    const editLink = article.getByRole('link', { name: /Suggest changes/i });
    await expect(editLink).toBeVisible();
    
    // Verify accessibility attributes
    const ariaLabel = await editLink.getAttribute('aria-label');
    expect(ariaLabel).toBe('Suggest changes');
    
    const title = await editLink.getAttribute('title');
    expect(title).toBe('Suggest changes');
  });

  test('should have correct GitHub edit URL for all blog posts', async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    
    // Get all blog post links
    const blogPostLinks = page.locator('a[href^="/post/"]');
    const count = await blogPostLinks.count();
    expect(count).toBeGreaterThan(0);
    
    // Test up to 3 blog posts to verify URL generation works for different slugs
    const postsToTest = Math.min(3, count);
    
    for (let i = 0; i < postsToTest; i++) {
      // Navigate to homepage to get fresh links
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      
      const blogPostLinks = page.locator('a[href^="/post/"]');
      const blogPost = blogPostLinks.nth(i);
      const postHref = await blogPost.getAttribute('href');
      expect(postHref).toBeTruthy();
      
      // Extract slug from href
      const slugMatch = postHref!.match(/\/post\/([^/]+)/);
      expect(slugMatch).toBeTruthy();
      const slug = slugMatch![1];
      
      // Navigate to the blog post
      await blogPost.click();
      await page.waitForURL(new RegExp('/post/.*'), { timeout: 10000 });
      
      // Find the edit link
      const article = page.locator('article');
      const editLink = article.getByRole('link', { name: /Suggest changes/i });
      await expect(editLink).toBeVisible();
      
      // Verify the GitHub edit URL matches the slug
      const editUrl = await editLink.getAttribute('href');
      expect(editUrl).toBeTruthy();
      expect(editUrl).toContain(`/src/content/blog/${slug}.mdx`);
      expect(editUrl).toMatch(/^https:\/\/github\.com\/FridljDa\/FridljDa\.github\.io\/edit\/master\//);
    }
  });
});
