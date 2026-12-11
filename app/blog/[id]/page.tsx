import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Masthead } from "../../Masthead";
import { RetryButton } from "../../RetryButton";
import { recordId } from "../../lib/content-input";
import { findArticle } from "../../lib/content-store";

type Props = { params: Promise<{ id: string }> };
const date = new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" });

async function Article({ params }: Props) {
  const { id } = await params;
  if (!recordId(id)) notFound();
  const article = await findArticle(id);
  if (article.status === "not-found") notFound();
  if (article.status === "unavailable") return <p role="alert">Couldn’t load this article. <RetryButton />.</p>;
  return <article className="grid gap-8">
    <header className="grid gap-3">
      <h1 className="text-4xl leading-none font-black [overflow-wrap:anywhere] sm:text-6xl">{article.title}</h1>
      <p className="text-lg font-bold [overflow-wrap:anywhere]">By {article.authorName}</p>
      <time className="text-neutral-700" dateTime={article.publishedAt}>{date.format(new Date(article.publishedAt))}</time>
    </header>
    <div className="grid max-w-[70ch] gap-5 text-lg leading-relaxed [overflow-wrap:anywhere]">
      {article.body.split(/\r?\n\s*\r?\n/).map((paragraph, index) => <p key={index} className="whitespace-pre-wrap">{paragraph}</p>)}
    </div>
  </article>;
}

export default function ArticlePage({ params }: Props) {
  return <>
    <Masthead page="blog" />
    <main id="main" className="mx-auto grid max-w-4xl gap-6 px-[var(--gutter)] pt-12 pb-20">
      <Link className="w-fit font-bold underline underline-offset-4" href="/blog">Back to Student blog</Link>
      <Suspense fallback={<p role="status">Loading article…</p>}><Article params={params} /></Suspense>
    </main>
  </>;
}
