import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { chapter, Masthead } from "../Masthead";
import { RetryButton } from "../RetryButton";
import { readEventSchedule, type listEvents } from "../lib/content-store";

export const metadata: Metadata = {
  title: "Events | GDGOC LASU",
  description: "Find upcoming GDGOC LASU events and browse past chapter events.",
};

type Events = NonNullable<Awaited<ReturnType<typeof listEvents>>>;
const date = new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Lagos" });

function EventList({ events, past = false }: { events: Events; past?: boolean }) {
  return events.length ? (
    <ul className="grid gap-4 md:grid-cols-2">
      {events.map((event) => (
        <li key={event.id} id={`event-${event.id}`} className="grid scroll-mt-5 content-start gap-3 rounded-2xl border-2 bg-white p-5 sm:p-7">
          <time className="font-semibold text-neutral-700" dateTime={event.startsAt}>{date.format(new Date(event.startsAt))} (Lagos)</time>
          <h3 className="text-2xl leading-tight font-black [overflow-wrap:anywhere]">{event.title}</h3>
          {event.description && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{event.description}</p>}
          {!past && event.registrationUrl && <a className="mt-2 w-fit rounded-full bg-[var(--ink)] px-5 py-3 font-bold text-white hover:underline" href={event.registrationUrl}>Register for this event</a>}
        </li>
      ))}
    </ul>
  ) : <p className="rounded-xl border bg-white p-5">{past ? "No past events have been listed yet." : "No upcoming events are listed right now."}</p>;
}

async function EventSchedule() {
  await connection();
  const schedule = await readEventSchedule();
  if (schedule === null) return <p role="alert" className="rounded-xl border bg-white p-5">Couldn’t load events. <RetryButton />.</p>;
  const { upcoming, past } = schedule;
  return <div className="grid gap-12">
    <section className="grid gap-4" aria-labelledby="upcoming"><h2 id="upcoming" className="text-3xl font-black">Upcoming events</h2><EventList events={upcoming} /></section>
    <section className="grid gap-4" aria-labelledby="past"><h2 id="past" className="text-3xl font-black">Past events</h2><EventList events={past} past /></section>
  </div>;
}

export default function EventsPage() {
  return <>
    <Masthead page="events" />
    <main id="main" className="mx-auto grid max-w-6xl gap-10 px-[var(--gutter)] pt-15 pb-20">
      <header className="grid gap-3">
        <h1 className="text-5xl leading-none font-black sm:text-7xl">Chapter events</h1>
        <p className="max-w-xl text-lg">Find the next GDGOC LASU meetup, workshop or chapter event.</p>
        <a className="w-fit font-bold underline underline-offset-4" href={`${chapter}#data-block-for-upcomingEvents-Z6QAvnSeCT`}>Official GDG calendar</a>
      </header>
      <Suspense fallback={<p role="status">Loading events…</p>}><EventSchedule /></Suspense>
    </main>
  </>;
}
