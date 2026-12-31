import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { readCommunity } from "../lib/synced-content";
import { chapter, Masthead } from "../Masthead";
import { SiteFooter } from "../SiteFooter";
import { NameDrop } from "./NameDrop";
import styles from "./community.module.css";

export const metadata: Metadata = {
  title: "Community | GDGOC LASU",
  description: "Meet the students who make up GDGOC LASU.",
  // Members' names stay out of search results.
  robots: { index: false },
};

async function Names() {
  await connection();
  const { total, members } = await readCommunity();
  return <NameDrop total={total} members={members} />;
}

export default function CommunityPage() {
  const link = "font-bold underline! underline-offset-4";
  return <>
    <Masthead page="community" />
    <main id="main">
      <Suspense fallback={<div className={styles.hero}><p className="sr-only" role="status">Loading names…</p></div>}><Names /></Suspense>
      <section className="grid gap-3 border-t-2 bg-white px-[var(--gutter)] py-14" aria-labelledby="names-note">
        <h2 id="names-note" className="text-3xl font-black sm:text-4xl">About the names</h2>
        <p className="max-w-2xl text-lg">Each sticker is a member who has registered for at least one event on <a className={link} href={chapter}>our GDG community page</a>. The number is how many events they registered for.</p>
        <p className="max-w-2xl text-lg">New here? <a className={link} href={chapter}>Join the chapter</a> and register for an event. Your name joins the pile the next time we update the list.</p>
        <p className="max-w-2xl text-lg">Don’t want your name here? <a className={link} href={chapter}>Contact us on our GDG page</a>: tap the envelope near the top, and we’ll take it off.</p>
      </section>
    </main>
    <SiteFooter />
  </>;
}
