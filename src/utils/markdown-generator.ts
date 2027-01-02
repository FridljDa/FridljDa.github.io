import { BIOGRAPHY, SITE } from '../data/site';
import { experienceAt } from '../data/experience';
import { authorLine, PUBLICATIONS } from '../data/publications';
import type { CollectionEntry } from 'astro:content';
import { readBlogPostFile, extractMarkdownContent } from './content-reader';
import { absoluteUrl, mdxToMarkdown } from './mdx-to-markdown';

export function biographyToMarkdown(): string {
  const interestsSection =
    BIOGRAPHY.interests.length > 0
      ? `## Interests\n\n${BIOGRAPHY.interests.map((i) => `- ${i}`).join('\n')}\n\n`
      : '';

  const educationSection =
    BIOGRAPHY.education.length > 0
      ? `## Education\n\n${BIOGRAPHY.education
          .map((edu) => `- **${edu.course}**, ${edu.year} — ${edu.institution}`)
          .join('\n')}\n\n`
      : '';

  const skillsSection = `## Skills\n\n${BIOGRAPHY.skills
    .map((s) => `- **${s.label}:** ${s.details}`)
    .join('\n')}\n\n`;

  const socialSection =
    BIOGRAPHY.social.length > 0
      ? `## Social Links\n\n${BIOGRAPHY.social
          .map((s) => `- [${s.name}](${s.url})`)
          .join('\n')}\n\n`
      : '';

  return `# ${BIOGRAPHY.name}

**${BIOGRAPHY.role}** at [${BIOGRAPHY.organization.name}](${BIOGRAPHY.organization.url})

${mdxToMarkdown(BIOGRAPHY.bio)}

${interestsSection}${skillsSection}${educationSection}${socialSection}`;
}

export function experienceToMarkdown(): string {
  const experiences = experienceAt().map((exp) => {
    const startDate = new Date(exp.dateStart).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const endDate = exp.dateEnd
      ? new Date(exp.dateEnd).toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        })
      : 'Present';

    return `## ${exp.title}

**${exp.company}** | ${exp.location} | ${startDate} — ${endDate}

${mdxToMarkdown(exp.description)}`;
  });

  return `# Experience

${experiences.join('\n')}`;
}

export function publicationsToMarkdown(): string {
  const publications = PUBLICATIONS.map((pub) => {
    const parts: string[] = [`## ${pub.title}`];

    if (pub.authors) {
      const { names, note } = authorLine(pub);
      parts.push(`**Authors:** ${names.replaceAll('*', '\\*')}${note ? ` (\\* ${note})` : ''}`);
    }
    if (pub.publicationShort) {
      parts.push(`**Journal:** ${pub.publicationShort}`);
    }
    if (pub.date) {
      parts.push(`**Date:** ${pub.date}`);
    }
    if (pub.urlPdf) {
      parts.push(`**Publication:** [${pub.urlPdf}](${pub.urlPdf})`);
    }
    if (pub.urlCode) {
      parts.push(`**Code:** [${pub.urlCode}](${pub.urlCode})`);
    }
    if (pub.urlDataset) {
      parts.push(`**Dataset:** [${pub.urlDataset}](${pub.urlDataset})`);
    }
    if (pub.summary) {
      parts.push(pub.summary);
    }

    return parts.join('\n\n');
  });

  return `# Publication

${publications.join('\n\n')}`;
}

export function blogPostToMarkdownSummary(
  post: CollectionEntry<'blog'>
): string {
  const description = post.data.description
    ? `${post.data.description}\n\n`
    : '';
  const publishedDate = post.data.pubDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const tags =
    post.data.tags && post.data.tags.length > 0
      ? `**Tags:** ${post.data.tags.join(', ')}\n\n`
      : '';

  return `## ${post.data.title}

${description}**Published:** ${publishedDate}

${tags}**Link:** [${post.data.title}](${postMarkdownUrl(post.id)})`;
}

const byNewest = (a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) =>
  b.data.pubDate.getTime() - a.data.pubDate.getTime();

const postMarkdownUrl = (id: string) => absoluteUrl(`/post/${id}.md`);

/** Biography, experience and publications: the full record, for index.md and the chat. */
export function profileToMarkdown(): string {
  return `${biographyToMarkdown()}
---

${experienceToMarkdown()}
---

${publicationsToMarkdown()}`;
}

export function generateHomePageMarkdown(
  blogPosts: CollectionEntry<'blog'>[]
): string {
  const blogPostsSection = [...blogPosts]
    .sort(byNewest)
    .map((post) => blogPostToMarkdownSummary(post))
    .join('\n\n');

  return `# Daniel Fridljand - Personal Website

This page contains my professional biography, experience, and blog posts.

---

${profileToMarkdown()}
---

# Blog Posts

${blogPostsSection}`;
}

/** llms.txt (https://llmstxt.org): where agents find what, every post included. */
export function generateLlmsTxt(blogPosts: CollectionEntry<'blog'>[]): string {
  const posts = [...blogPosts].sort(byNewest).map((post) => {
    const summary = post.data.description ? `: ${post.data.description}` : '';
    return `- [${post.data.title}](${postMarkdownUrl(post.id)})${summary}`;
  });

  return `# ${BIOGRAPHY.name}

> ${BIOGRAPHY.role} at ${BIOGRAPHY.organization.name}. ${SITE.description}.

Every page below is Markdown. For a post's web page, with its figures drawn, drop the \`.md\`.

## Profile

- [Full profile](${absoluteUrl('/index.md')}): biography, skills, education, every position in detail, and publications. This is the complete record; the résumé PDF is a selection from it.
- [Résumé (PDF)](${absoluteUrl(BIOGRAPHY.resumeUrl)}): one page, for printing
- [Sitemap](${absoluteUrl('/sitemap.xml')})

## Blog posts

${posts.join('\n')}

## License and usage

- Unless otherwise noted, content is copyright ${BIOGRAPHY.name}.
- Quote with attribution and link to the canonical URL.
`;
}

// The posts' files only change with a deploy, and the chat asks for all of them
// on every message.
const converted = new Map<string, string>();

async function postBody(id: string): Promise<string> {
  const cached = import.meta.env.PROD ? converted.get(id) : undefined;
  if (cached !== undefined) return cached;
  const body = mdxToMarkdown(extractMarkdownContent(await readBlogPostFile(id)));
  converted.set(id, body);
  return body;
}

export async function getBlogPostRawMarkdown(
  post: CollectionEntry<'blog'>
): Promise<string> {
  const { title, description, pubDate, updatedDate, tags, image } = post.data;
  // A JSON string is a valid YAML string, whatever quotes or colons it holds.
  const frontmatter = [
    `title: ${JSON.stringify(title)}`,
    description && `description: ${JSON.stringify(description)}`,
    `canonical: ${absoluteUrl(`/post/${post.id}`)}`,
    `author: ${BIOGRAPHY.name}`,
    `pubDate: ${pubDate.toISOString()}`,
    updatedDate && `updatedDate: ${updatedDate.toISOString()}`,
    tags.length > 0 && `tags:\n${tags.map((tag: string) => `  - ${JSON.stringify(tag)}`).join('\n')}`,
    image && `image: ${absoluteUrl(image)}`,
  ].filter(Boolean);

  return `---\n${frontmatter.join('\n')}\n---\n\n${await postBody(post.id)}`;
}
