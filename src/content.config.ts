import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { LINKEDIN, countCharacters } from './utils/linkedin';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    // Pins the post above the recent ones on the home page, in this order.
    featured: z.number().int().positive().optional(),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    // For link previews, where `image` is a format some of them handle poorly (WebP).
    socialImage: z.string().optional(),
    math: z.boolean().default(false),
  }),
});

/**
 * LinkedIn versions of blog posts, written by hand and never listed on the
 * site. The filename is the post's slug, or `<slug>.<name>` for a later post
 * on the same blog post, and the body is the post text, kept as plain text.
 * See src/content/adaptations/linkedin/AGENTS.md, which the pattern leaves out.
 */
const linkedin = defineCollection({
  loader: glob({
    pattern: ['*.md', '!AGENTS.md'],
    base: './src/content/adaptations/linkedin',
    // The filename as it is: the default slugifies the dot in `<slug>.<name>` away.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  // Strict, so a field LinkedIn has no place for fails the build instead of
  // being dropped without a word.
  schema: z
    .object({
      status: z.enum(['draft', 'posted']).default('draft'),
      postedAt: z.coerce.date().optional(),
      url: z.url().optional(),
      // A post takes one image or one video; more images go in comments, one each.
      image: z.string().optional(),
      // A video's id in scripts/video/entry.tsx, rendered with `npm run video`.
      // Its MP4 is not committed: see src/remotion/AGENTS.md.
      video: z.string().optional(),
      comments: z
        .array(
          z
            .object({
              text: z.string().refine((text) => countCharacters(text) <= LINKEDIN.maxCommentLength, {
                message: `A LinkedIn comment holds at most ${LINKEDIN.maxCommentLength} characters`,
              }),
              image: z.string().optional(),
            })
            .strict(),
        )
        .default([]),
    })
    .strict()
    .refine((post) => !(post.image && post.video), { message: 'A LinkedIn post takes an image or a video, not both' }),
});

/**
 * Slides for a talk on a blog post, written by hand and never listed on the
 * site. The filename is the post's slug and the body is MDX: one <Slide> per
 * slide, with its speaker notes in <Notes>. See
 * src/content/adaptations/presentation/AGENTS.md.
 */
const presentation = defineCollection({
  loader: glob({ pattern: ['*.mdx'], base: './src/content/adaptations/presentation' }),
  schema: z
    .object({
      // Roughly how long the talk runs, without questions.
      minutes: z.number().int().positive(),
    })
    .strict(),
});

export const collections = { blog, linkedin, presentation };
