import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Masthead } from "../Masthead";
import { RetryButton } from "../RetryButton";
import { listArticles } from "../lib/content-store";

export const metadata: Metadata = {
  title: "Student blog | GDGOC LASU",
  description: "Read articles written by LASU students in the GDGOC LASU community.",
};

async function ArticleIndex() {
  await connection();
  const articles = await listArticles();
  if (articles === null) return <p role="alert" className="rounded-xl border bg-white p-5">Couldn’t load articles. <RetryButton />.</p>;
  if (!articles.length) return <p className="rounded-xl border bg-white p-5">No student articles have been published yet.</p>;
  return <ul className="grid gap-4">
    {articles.map((article) => <li key={article.id}>
      <Link href={`/blog/${article.id}`} prefetch={false} className="grid gap-2 rounded-2xl border-2 bg-white p-5 hover:bg-[var(--blue)] sm:p-7">
        <h2 className="text-2xl leading-tight font-black [overflow-wrap:anywhere]">{article.title}</h2>
        <p className="font-semibold text-neutral-700 [overflow-wrap:anywhere]">By {article.authorName}</p>
      </Link>
    </li>)}
  </ul>;
}

export default function BlogPage() {
  return <>
    <Masthead page="blog" />
    <main id="main" className="mx-auto grid max-w-4xl gap-10 px-[var(--gutter)] pt-15 pb-20">
      <header className="grid gap-3">
        <h1 className="text-5xl leading-none font-black sm:text-7xl">Student blog</h1>
        <p className="max-w-xl text-lg">Articles written by students in the GDGOC LASU community.</p>
      </header>
      <Suspense fallback={<p role="status">Loading articles…</p>}><ArticleIndex /></Suspense>
    </main>
  </>;
}
