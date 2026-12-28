import type { Metadata } from 'next';
import Link from 'next/link';
import ScrollReveal from '../components/ScrollReveal';
import { formatPostDate } from '../lib/dates';
import { fetchPosts } from '../lib/api/resources';
import { isApiConfigured } from '../lib/api/client';
import type { PostMeta } from '../lib/api/types';
import BlogHero from './BlogHero';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Blog & Resources | GDGOC LASU',
  description:
    'Tutorials, write-ups from our sessions, announcements and community updates from Google Developer Groups on Campus, Lagos State University.',
};

/* Rotating tints so the card grid reads as a set. */
const tints = ['var(--tint-blue)', 'var(--tint-red)', 'var(--tint-yellow)', 'var(--tint-green)'];

export const revalidate = 300;

async function loadPosts(): Promise<PostMeta[]> {
  if (!isApiConfigured()) return [];
  try {
    return (await fetchPosts()).posts;
  } catch {
    return [];
  }
}

export default async function BlogPage() {
  const posts = await loadPosts();
  const [featured, ...rest] = posts;

  return (
    <main className={styles.main}>
      <BlogHero />

      <section className={styles.listSection}>
        <div className="container">
          {posts.length === 0 ? (
            <div className={styles.emptyState}>
              <h2 className="heading-font">No posts published yet</h2>
              <p>
                The first one is being written.{' '}
                <Link href="/blog/write">Write it</Link>.
              </p>
            </div>
          ) : (
            <>
              {/* Featured — the most recent post */}
              <ScrollReveal>
                <Link href={`/blog/${featured.slug}`} className={styles.featured}>
                  <div className={styles.featuredBody}>
                    <p className={styles.featuredLabel}>Latest</p>
                    <h2 className={styles.featuredTitle}>{featured.title}</h2>
                    <p className={styles.featuredExcerpt}>{featured.excerpt}</p>
                    <p className={styles.meta}>
                      <span>{featured.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatPostDate(featured.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featured.readingTime} min read</span>
                    </p>
                  </div>
                  <span className={styles.featuredCta}>
                    Read it
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
              </ScrollReveal>

              {rest.length > 0 && (
                <div className={styles.grid}>
                  {rest.map((post, i) => (
                    <ScrollReveal key={post.slug} delay={i * 70}>
                      <Link
                        href={`/blog/${post.slug}`}
                        className={styles.card}
                        style={{ background: tints[i % tints.length] }}
                      >
                        <p className={styles.category}>{post.category}</p>
                        <h3 className={styles.cardTitle}>{post.title}</h3>
                        <p className={styles.cardExcerpt}>{post.excerpt}</p>
                        <p className={styles.meta}>
                          <span>{formatPostDate(post.date)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readingTime} min read</span>
                        </p>
                      </Link>
                    </ScrollReveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
