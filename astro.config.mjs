// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

// https://astro.build/config
export default defineConfig({
  // AI discoverability: Site URL configuration for proper canonical URLs and structured data
  site: 'https://danielfridljand.de',
  base: '/',

  // The Missing Compiler was renamed The Missing Test Suite; keep its old links working.
  redirects: {
    '/post/the-missing-compiler': '/post/the-missing-test-suite',
    '/post/the-missing-compiler/linkedin': '/post/the-missing-test-suite/linkedin',
    '/post/the-missing-compiler.md': '/post/the-missing-test-suite.md',
    // The freMTPL2 head-block post was replaced as the first of the pricing series.
    '/post/fremtpl2-head-block': '/post/frequency-times-severity',
    '/post/fremtpl2-head-block.md': '/post/frequency-times-severity.md',
  },
  // Enable Server-Side Rendering
  output: 'server',
  
  // Configure the Node.js adapter
  adapter: node({
    // 'standalone' creates a server that runs on its own.
    // This is ideal for Render web services.
    mode: 'standalone',
  }),

  integrations: [
    react(),
    mdx()
  ],
  
  vite: {
    plugins: [tailwind()],
    // The browsers Tailwind 4 supports. Astro's default target is the newest
    // ones, which drops the prefixes Safari 16 and 17 need (backdrop-filter).
    build: {
      cssTarget: ['chrome111', 'edge111', 'firefox128', 'safari16.4', 'ios16.4'],
    },
    // Pre-bundled at startup: otherwise the dev server discovers Remotion (and
    // the slides' reveal.js) on a page's first visit, re-bundles it, and fails
    // that page's requests with 504.
    optimizeDeps: {
      include: ['remotion', '@remotion/player', 'reveal.js', 'reveal.js/plugin/notes'],
    },
  },
  
  // Server configuration
  server: {
    // HOST: true is critical for Docker/Render environments.
    // It binds the server to 0.0.0.0 instead of localhost/127.0.0.1
    // enabling external access through the container network.
    host: true,
    port: 4321,
  },
  
  // Keeps a space between inline elements on separate lines, as the components
  // are written for. Astro 7's default ('jsx') removes it.
  compressHTML: true,

  markdown: {
    // Astro 7's default processor (Sätteri) doesn't run remark and rehype plugins.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeKatex,
        rehypeSlug,
        [rehypeAutolinkHeadings, {
          behavior: 'wrap',
          properties: {
            class: 'heading-link'
          }
        }]
      ],
    }),
    shikiConfig: {
      theme: 'github-dark',
      wrap: true
    }
  }
});
