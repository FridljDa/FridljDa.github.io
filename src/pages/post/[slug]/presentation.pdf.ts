/**
 * The slides of a talk on a blog post as a PDF: the one `npm run
 * presentation:pdf` wrote to src/content/reposts/presentation/<slug>.pdf and
 * that is committed next to the deck. The post links it.
 *
 * Only posts with a deck and a printed PDF have one; the rest are a 404.
 */
import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';

export const GET: APIRoute = async ({ params }) => {
  // The slug must name a deck, which also keeps it from naming any other file.
  const deck = params.slug ? await getEntry('presentation', params.slug) : undefined;
  if (!deck) return new Response('Not found', { status: 404 });

  const fs = await import('fs/promises');
  const path = await import('path');
  const file = path.join(process.cwd(), 'src/content/reposts/presentation', `${deck.id}.pdf`);
  let pdf: Buffer;
  try {
    pdf = await fs.readFile(file);
  } catch {
    return new Response('Not found', { status: 404 });
  }

  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${deck.id}-slides.pdf"`,
      'X-Robots-Tag': 'noindex',
    },
  });
};
