import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  // Agents that ask for Markdown get it at the page's own address. Browsers
  // never ask for it.
  const markdownPath =
    pathname === '/' ? '/index.md' : pathname.replace(/^\/post\/([^/.]+)\/?$/, '/post/$1.md');
  const hasMarkdown = markdownPath !== pathname;
  const wantsMarkdown = context.request.headers.get('accept')?.includes('text/markdown');
  const response = await (hasMarkdown && wantsMarkdown ? next(markdownPath) : next());
  if (hasMarkdown) response.headers.append('Vary', 'Accept');
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains'
  );
  response.headers.set('X-Content-Type-Options', 'nosniff');
  // The slides' speaker view shows the current and next slide in frames of
  // the same page, so the slides may be framed by this site, and only by it.
  const framedBySelf = /^\/post\/[^/]+\/presentation\/?$/.test(pathname);
  response.headers.set(
    'Content-Security-Policy',
    framedBySelf ? "frame-ancestors 'self'" : "frame-ancestors 'none'"
  );
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (!response.headers.has('Cache-Control')) {
    response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  }
  return response;
});
