import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllSlugs, getAllPosts, getPostBySlug, formatPostDate } from '../../lib/posts';
import styles from './page.module.css';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Post not found | GDGOC LASU' };

  return {
    title: `${post.title} | GDGOC LASU`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
    },
    // Drafts stay out of search results even though the URL works.
    robots: post.draft ? { index: false, follow: false } : undefined,
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const more = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 2);

  return (
    <main className={styles.main}>
      <article>
        <header className={styles.header}>
          <div className={styles.dotGrid} aria-hidden="true" />
          <div className="container">
            <div className={styles.headerInner}>
              <Link href="/blog" className={styles.backLink}>
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M13 8H3M3 8L7 4M3 8L7 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                All posts
              </Link>

              <p className={styles.category}>{post.category}</p>
              {post.draft && <p className={styles.draftBadge}>Draft — not publicly listed</p>}
              <h1 className={styles.title}>{post.title}</h1>
              <p className={styles.excerpt}>{post.excerpt}</p>

              <div className={styles.byline}>
                <span className={styles.author}>{post.author}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime} min read</span>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.bodySection}>
          <div className="container">
            {/* Safe today: posts are repo files reviewed in a PR. See the note in app/lib/posts.ts. */}
            <div className={styles.prose} dangerouslySetInnerHTML={{ __html: post.html }} />

            {post.tags.length > 0 && (
              <ul className={styles.tags}>
                {post.tags.map((tag) => (
                  <li key={tag}>#{tag}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className={`${styles.moreSection} section-dark`}>
          <div className="container">
            <h2 className={`${styles.moreTitle} heading-font`}>Keep reading</h2>
            <div className={styles.moreGrid}>
              {more.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className={styles.moreCard}>
                  <p className={styles.moreCategory}>{p.category}</p>
                  <h3>{p.title}</h3>
                  <p className={styles.moreExcerpt}>{p.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
