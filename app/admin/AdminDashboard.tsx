import Link from "next/link";
import { RetryButton } from "../RetryButton";
import { listArticles, listEvents, listMembers } from "../lib/content-store";
import { signOutAdmin } from "./auth-actions";
import { BlogForm, DeleteContent, EventForm, MemberForm } from "./AdminForms";

const section = "grid scroll-mt-6 gap-6 rounded-2xl border-2 bg-white p-5 sm:p-8";
const listItem = "grid gap-3 border-t border-neutral-300 py-4 first:border-t-0 first:pt-0";
const lagosDate = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

function ListUnavailable() {
  return <p role="alert">Couldn’t load the list. <RetryButton />.</p>;
}

export async function AdminDashboard() {
  const [members, events, articles] = await Promise.all([listMembers(), listEvents(), listArticles()]);
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <Link href="/" className="w-fit font-semibold underline underline-offset-4">GDGOC LASU site</Link>
          <h1 className="text-4xl leading-none font-black sm:text-5xl">Chapter admin</h1>
        </div>
        <form action={signOutAdmin}><button className="min-h-11 cursor-pointer rounded-full border-2 px-5 font-bold hover:bg-white" type="submit">Sign out</button></form>
      </header>
      <nav aria-label="Manage chapter content" className="flex flex-wrap gap-2">
        {["Teams", "Events", "Blog"].map((name) => <a key={name} href={`#${name.toLowerCase()}`} className="rounded-full bg-white px-5 py-2.5 font-bold hover:underline">{name}</a>)}
      </nav>
      <section id="teams" className={section} aria-labelledby="admin-teams">
        <h2 id="admin-teams" className="text-3xl font-black">Teams</h2>
        <MemberForm />
        <div className="grid gap-3 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Roster entries</h3>
          {members ? members.length ? <ul>{members.map((member) => (
            <li key={member.id} className={listItem}>
              <p className="break-words"><strong>{member.name}</strong>, {member.role}<span className="block text-sm text-neutral-700">{member.academicYearStart ? `${member.academicYearStart}/${member.academicYearStart + 1}` : "Current team"}</span></p>
              <details className="rounded-lg border border-neutral-400 p-3">
                <summary className="cursor-pointer font-bold">Edit member</summary>
                <div className="mt-4"><MemberForm member={member} /></div>
              </details>
              <DeleteContent id={member.id} name={member.name} kind="member" />
            </li>
          ))}</ul> : <p>No members yet.</p> : <ListUnavailable />}
        </div>
      </section>
      <section id="events" className={section} aria-labelledby="admin-events">
        <h2 id="admin-events" className="text-3xl font-black">Events</h2>
        <EventForm />
        <div className="grid gap-3 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Published events</h3>
          {events ? events.length ? <ul>{events.map((event) => (
            <li key={event.id} className={listItem}>
              <p className="break-words"><strong>{event.title}</strong><time className="block text-sm text-neutral-700" dateTime={event.startsAt}>{lagosDate.format(new Date(event.startsAt))} (Lagos)</time></p>
              <DeleteContent id={event.id} name={event.title} kind="event" />
            </li>
          ))}</ul> : <p>No events yet.</p> : <ListUnavailable />}
        </div>
      </section>
      <section id="blog" className={section} aria-labelledby="admin-blog">
        <h2 id="admin-blog" className="text-3xl font-black">Blog</h2>
        <BlogForm />
        <div className="grid gap-3 border-t-2 border-neutral-300 pt-5">
          <h3 className="text-xl font-extrabold">Published articles</h3>
          {articles ? articles.length ? <ul>{articles.map((article) => (
            <li key={article.id} className={listItem}>
              <p className="break-words"><strong>{article.title}</strong><span className="block text-sm text-neutral-700">By {article.authorName}</span></p>
              <DeleteContent id={article.id} name={article.title} kind="article" />
            </li>
          ))}</ul> : <p>No articles yet.</p> : <ListUnavailable />}
        </div>
      </section>
    </div>
  );
}
