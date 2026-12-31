import type { Metadata } from "next";
import Link from "next/link";
import { Masthead } from "../Masthead";
import { SiteFooter } from "../SiteFooter";
import { NameDrop, type Member } from "./NameDrop";
import community from "./members.json";

export const metadata: Metadata = {
  title: "Community | GDGOC LASU",
  description: "Meet the students who make up GDGOC LASU.",
  // Members' names stay out of search results.
  robots: { index: false },
};

export default function CommunityPage() {
  return <>
    <Masthead page="community" />
    <main id="main">
      <NameDrop total={community.total} members={community.members as Member[]} />
      <section className="grid gap-3 border-t-2 bg-white px-[var(--gutter)] py-14" aria-labelledby="names-note">
        <h2 id="names-note" className="text-3xl font-black sm:text-4xl">About the names</h2>
        <p className="max-w-2xl text-lg">Each sticker is a member who has registered for at least one event on our GDG community page. The number is how many events they registered for.</p>
        <p className="max-w-2xl text-lg">Don’t want your name here? <Link className="font-bold underline! underline-offset-4" href="/contact">Contact us</Link> and we’ll take it off.</p>
      </section>
    </main>
    <SiteFooter />
  </>;
}
