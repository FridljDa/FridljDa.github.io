import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { generateLlmsTxt } from '../utils/markdown-generator';

export const GET: APIRoute = async () =>
  new Response(generateLlmsTxt(await getCollection('blog')), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
