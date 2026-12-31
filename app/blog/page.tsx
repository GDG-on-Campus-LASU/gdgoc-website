import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Masthead } from "../Masthead";
import { RetryButton } from "../RetryButton";
import type { PostMeta } from "../lib/api/types";
import driveAlbums from "../data/drive-albums.json";
import { readPost, readPosts } from "../lib/chapter-api";
import { formatPostDate } from "../lib/dates";
import { SiteFooter } from "../SiteFooter";
import styles from "./blog.module.css";
import { chapterPictures, picturesIn } from "./pictures";
import { PixelPicture } from "./PixelPicture";

// The list doesn't include article text, so finding a writer's own picture means reading the article.
const WITH_OWN_PICTURE = 12;

async function ArticlePicture({ post, own, sizes, eager }: { post: PostMeta; own: boolean; sizes: string; eager?: boolean }) {
  const article = own ? await readPost(post.slug) : null;
  const picture = (article?.status === "found" ? picturesIn(article.post.html)[0] : undefined) ?? chapterPictures(post, driveAlbums, 8).pictures[7];
  return <PixelPicture src={picture.src} alt="" sizes={sizes} eager={eager} />;
}

function ArticleMeta({ post }: { post: PostMeta }) {
  return <p className={styles.meta}>
    <span>By {post.author}</span>
    <time dateTime={post.date}>{formatPostDate(post.date)}</time>
    <span>{post.readingTime} min read</span>
  </p>;
}

function Arrow() {
  return <svg aria-hidden="true" className={styles.arrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h15m-6-6 6 6-6 6" />
  </svg>;
}

export const metadata: Metadata = {
  title: "Student blog | GDGOC LASU",
  description: "Read articles written by LASU students in the GDGOC LASU community.",
};

async function ArticleIndex() {
  await connection();
  const articles = await readPosts();
  if (articles === null) return <p role="alert" className={styles.note}>Couldn’t load articles. <RetryButton />.</p>;
  const [latest, ...earlier] = articles;
  if (!latest) return <p className={styles.note}>No student articles have been published yet.</p>;
  return <>
    <Link href={`/blog/${latest.slug}`} prefetch={false} className={`rise ${styles.feature}`}>
      <span className={styles.featurePicture}><Suspense fallback={null}><ArticlePicture post={latest} own sizes="(max-width: 900px) 100vw, 480px" eager /></Suspense></span>
      <div className={styles.featureCopy}>
      <p className="font-bold">Latest article</p>
      <h2>{latest.title}</h2>
      <p className={styles.lede}>{latest.excerpt}</p>
      <ArticleMeta post={latest} />
      <span className="mt-2 inline-flex items-center gap-2 font-bold">Read article <Arrow /></span>
      </div>
    </Link>
    {earlier.length > 0 && <section className={styles.earlier} aria-labelledby="earlier-articles">
      <h2 id="earlier-articles" className="mb-4 text-2xl font-black">Earlier articles</h2>
      <ul>{earlier.map((article, index) => <li className="rise" key={article.slug}>
        <Link href={`/blog/${article.slug}`} prefetch={false} className={styles.row}>
          <span className={styles.rowPicture}><Suspense fallback={null}><ArticlePicture post={article} own={index < WITH_OWN_PICTURE} sizes="180px" /></Suspense></span>
          <div className="min-w-0 flex-1">
            <h3>{article.title}</h3>
            <ArticleMeta post={article} />
          </div>
          <Arrow />
        </Link>
      </li>)}</ul>
    </section>}
  </>;
}

export default function BlogPage() {
  return <>
    <Masthead page="blog" />
    <main id="main" className={styles.journal}>
      <div className={styles.shell}>
        <header className={styles.mast}>
          <div className={styles.heading}>
            <h1 className={`title-in ${styles.title}`}>Student blog</h1>
            <p className={styles.lede}>Articles written by students in the GDGOC LASU community.</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/blog/mine" className={styles.readLink}>My posts</Link>
            <Link href="/blog/write" className="button">Write an article</Link>
          </div>
        </header>
        <Suspense fallback={<p role="status">Loading articles…</p>}><ArticleIndex /></Suspense>
      </div>
    </main>
    <SiteFooter />
  </>;
}
