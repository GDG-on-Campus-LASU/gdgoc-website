import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Masthead } from "../../Masthead";
import { RetryButton } from "../../RetryButton";
import { SiteFooter } from "../../SiteFooter";
import { readPost } from "../../lib/chapter-api";
import driveAlbums from "../../data/drive-albums.json";
import { formatPostDate } from "../../lib/dates";
import styles from "../blog.module.css";
import { chapterPictures, picturesIn, quietPictures, splitCover } from "../pictures";
import { PictureStory } from "../PictureStory";
import { PixelPicture } from "../PixelPicture";
import pictureStyles from "../pictures.module.css";

const STORY_PICTURES = 7;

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
  const { cover, body } = splitCover(post.html);
  // The last of these stands in as the cover, so the section below never repeats it.
  const chapter = chapterPictures(post, driveAlbums, STORY_PICTURES + 1);
  const standIn = picturesIn(post.html).length === 0 ? chapter.pictures[STORY_PICTURES] : undefined;
  const top = cover ?? standIn;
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
    {top && <figure className={pictureStyles.cover}>
      <PixelPicture src={top.src} alt={top.alt} sizes="(max-width: 780px) 100vw, 736px" eager />
      {!cover && <figcaption>Chapter photo from <Link href={`/gallery/${chapter.album.id}`}>{chapter.album.title}</Link></figcaption>}
    </figure>}
    {/* The API sanitises this HTML before sending it. */}
    <div className={styles.articleBody} dangerouslySetInnerHTML={{ __html: quietPictures(body) }} />
    {post.tags.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Tags">{post.tags.map((tag) => <li key={tag} className="rounded-full border-2 bg-white px-3 py-1 text-sm font-bold">#{tag}</li>)}</ul>}
  </article>;
}

async function ArticlePictures({ params }: Props) {
  await connection();
  const result = await readPost((await params).slug);
  if (result.status !== "found") return null;
  const own = picturesIn(result.post.html).slice(0, STORY_PICTURES);
  const chapter = chapterPictures(result.post, driveAlbums, STORY_PICTURES + 1);
  const pictures = [...own, ...chapter.pictures.filter(({ src }) => !own.some((picture) => picture.src === src))].slice(0, STORY_PICTURES);
  const album = <Link className={styles.readLink} href={`/gallery/${chapter.album.id}`}>{chapter.album.title}</Link>;
  return <section className={pictureStyles.section} aria-labelledby="article-pictures">
    <div className={pictureStyles.intro}>
      <h2 id="article-pictures">In pictures</h2>
      <p>{own.length === STORY_PICTURES ? "Pictures from this article." : own.length ? <>From this article and {album}.</> : <>Chapter photos from {album}.</>}</p>
    </div>
    <PictureStory pictures={pictures} />
    <p className={pictureStyles.outro}><Link className="button button-yellow" href="/gallery">See the whole gallery</Link></p>
  </section>;
}

export default function ArticlePage({ params }: Props) {
  return <>
    <Masthead page="blog" />
    <main id="main" className={styles.journal}>
      <div className={styles.column}>
        <Link className={styles.readLink} href="/blog">Back to Student blog</Link>
        <Suspense fallback={<p role="status">Loading article…</p>}><Article params={params} /></Suspense>
      </div>
      <Suspense fallback={null}><ArticlePictures params={params} /></Suspense>
    </main>
    <SiteFooter />
  </>;
}
