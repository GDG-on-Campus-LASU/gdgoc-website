import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Masthead } from "../../Masthead";
import { RetryButton } from "../../RetryButton";
import { recordId } from "../../lib/content-input";
import { findArticle } from "../../lib/content-store";
import styles from "../blog.module.css";

type Props = { params: Promise<{ id: string }> };
const date = new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" });

async function Article({ params }: Props) {
  const { id } = await params;
  if (!recordId(id)) notFound();
  const article = await findArticle(id);
  if (article.status === "not-found") notFound();
  if (article.status === "unavailable") return <p role="alert" className={styles.note}>Couldn’t load this article. <RetryButton />.</p>;
  return <article className="grid gap-7">
    <header className={styles.heading}>
      <h1 className={styles.title}>{article.title}</h1>
      <p className={styles.meta}>
        <span>By {article.authorName}</span>
        <time dateTime={article.publishedAt}>{date.format(new Date(article.publishedAt))}</time>
      </p>
    </header>
    <div className={styles.articleBody}>
      {article.body.split(/\r?\n\s*\r?\n/).map((paragraph, index) => <p key={index} className="whitespace-pre-wrap">{paragraph}</p>)}
    </div>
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
  </>;
}
