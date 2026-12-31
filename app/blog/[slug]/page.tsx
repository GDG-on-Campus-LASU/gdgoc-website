import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Masthead } from "../../Masthead";
import { RetryButton } from "../../RetryButton";
import { SiteFooter } from "../../SiteFooter";
import { readPost } from "../../lib/chapter-api";
import { formatPostDate } from "../../lib/dates";
import styles from "../blog.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const result = await readPost((await params).slug);
  if (result.status !== "found") return { title: "Student blog | GDGOC LASU" };
  const { title, excerpt, date, author } = result.post;
  return {
    title: `${title} | GDGOC LASU`,
    description: excerpt,
    openGraph: { title, description: excerpt, type: "article", publishedTime: date, authors: [author] },
  };
}

async function Article({ params }: Props) {
  await connection();
  const result = await readPost((await params).slug);
  if (result.status === "not-found") notFound();
  if (result.status === "unavailable") return <p role="alert" className={styles.note}>Couldn’t load this article. <RetryButton />.</p>;
  const { post } = result;
  return <article className="grid gap-7">
    <header className={styles.heading}>
      <p className="font-bold">{post.category}</p>
      <h1 className={`title-in ${styles.title}`}>{post.title}</h1>
      <p className={styles.lede}>{post.excerpt}</p>
      <p className={styles.meta}>
        <span>By {post.author}</span>
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        <span>{post.readingTime} min read</span>
      </p>
    </header>
    {/* The API sanitises this HTML before sending it. */}
    <div className={styles.articleBody} dangerouslySetInnerHTML={{ __html: post.html }} />
    {post.tags.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Tags">{post.tags.map((tag) => <li key={tag} className="rounded-full border-2 bg-white px-3 py-1 text-sm font-bold">#{tag}</li>)}</ul>}
  </article>;
}

export default function ArticlePage({ params }: Props) {
  return <>
    <Masthead page="blog" />
    <main id="main" className={styles.journal}>
      <div className={styles.column}>
        <Link className={styles.readLink} href="/blog">Back to Student blog</Link>
        <Suspense fallback={<p role="status">Loading article…</p>}><Article params={params} /></Suspense>
      </div>
    </main>
    <SiteFooter />
  </>;
}
