/**
 * Blog content layer.
 *
 * Posts currently live as Markdown files in /content/blog. This module is the
 * ONLY place that knows that — pages import `getAllPosts` / `getPostBySlug`
 * and nothing else. When the admin dashboard lands and posts move into a
 * database, swap the bodies of these functions for queries and every page
 * keeps working unchanged.
 *
 * SECURITY NOTE for that migration: `html` below is rendered with
 * dangerouslySetInnerHTML. That is safe while posts are repo files written by
 * the team and reviewed in a PR. The moment posts come from a dashboard form,
 * the Markdown must be sanitised (e.g. rehype-sanitize) before it is rendered,
 * or any author becomes an XSS vector.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkHtml from 'remark-html';

const POSTS_DIR = path.join(process.cwd(), 'content', 'blog');

export interface PostMeta {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date string, e.g. "2026-11-28". */
  date: string;
  author: string;
  category: string;
  tags: string[];
  /** Minutes, estimated from word count. */
  readingTime: number;
  /** Hidden from listings and from the sitemap while true. */
  draft: boolean;
}

export interface Post extends PostMeta {
  html: string;
}

function estimateReadingTime(markdown: string) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function toMeta(slug: string, data: Record<string, unknown>, body: string): PostMeta {
  return {
    slug,
    title: typeof data.title === 'string' ? data.title : slug,
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    date: typeof data.date === 'string' ? data.date : '',
    author: typeof data.author === 'string' ? data.author : 'GDGOC LASU',
    category: typeof data.category === 'string' ? data.category : 'Updates',
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [],
    readingTime: estimateReadingTime(body),
    draft: data.draft === true,
  };
}

function readSlugs(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

/** Published posts, newest first. Drafts are excluded unless `includeDrafts`. */
export function getAllPosts({ includeDrafts = false } = {}): PostMeta[] {
  return readSlugs()
    .map((slug) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, `${slug}.md`), 'utf8');
      const { data, content } = matter(raw);
      return toMeta(slug, data, content);
    })
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug: string): Post | null {
  const file = path.join(POSTS_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;

  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const processed = remark().use(remarkGfm).use(remarkHtml, { sanitize: false }).processSync(content);

  return { ...toMeta(slug, data, content), html: String(processed) };
}

/** Slugs for generateStaticParams — includes drafts so they are previewable by URL. */
export function getAllSlugs(): string[] {
  return readSlugs();
}

/** Distinct categories across published posts, most used first. */
export function getCategories(): string[] {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

export function formatPostDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
