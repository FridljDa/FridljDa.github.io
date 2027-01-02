import { getCollection, type CollectionEntry } from 'astro:content';
import type { BlogPost } from '../components/BlogPostsSection';
import { calculateReadingTime } from './reading-time';
import { readBlogPostFile, extractMarkdownContent } from './content-reader';

/** How many posts the home page shows below the pinned ones. */
export const RECENT_POSTS = 6; // tests/posts-page.spec.ts checks this count
/** How many posts one page of /posts shows. */
export const POSTS_PER_PAGE = 50;

/** The home page's posts: the pinned ones in their order, and the newest of the rest. */
export async function getHomePagePosts(): Promise<{ featured: BlogPost[]; recent: BlogPost[]; total: number }> {
  const cards = await getPostCards();
  const place = new Map<string, number | undefined>(
    (await getCollection('blog')).map((post: CollectionEntry<'blog'>) => [post.id, post.data.featured])
  );
  return {
    featured: cards.filter((c) => place.get(c.slug)).sort((a, b) => place.get(a.slug)! - place.get(b.slug)!),
    recent: cards.filter((c) => !place.get(c.slug)).slice(0, RECENT_POSTS),
    total: cards.length,
  };
}

/** Every blog post as a card, newest first. */
export async function getPostCards(): Promise<BlogPost[]> {
  const blogPosts = (await getCollection('blog')).sort(
    (a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );
  return Promise.all(
    blogPosts.map(async (post: CollectionEntry<'blog'>) => {
      let readingTime: number | undefined;
      try {
        readingTime = calculateReadingTime(extractMarkdownContent(await readBlogPostFile(post.id)));
      } catch {
        // If we can't read the file, skip reading time
      }
      return {
        id: post.id,
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.pubDate.toISOString(),
        slug: post.id,
        image: post.data.image,
        tags: post.data.tags,
        readingTime,
      };
    })
  );
}

/** The URL of page `n` (1-based) of the post list. */
export function postsPageUrl(n: number): string {
  return n === 1 ? '/posts' : `/posts/${n}`;
}
