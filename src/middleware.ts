import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains'
  );
  response.headers.set('X-Content-Type-Options', 'nosniff');
  // The slides' speaker view shows the current and next slide in frames of
  // the same page, so the slides may be framed by this site, and only by it.
  const framedBySelf = /^\/post\/[^/]+\/presentation\/?$/.test(context.url.pathname);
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
