import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { type CSSProperties, Suspense } from "react";
import EventCalendar from "../components/EventCalendar";
import { eventFormats } from "../data/events";
import type { GdgEvent } from "../lib/api/types";
import { readEvents } from "../lib/chapter-api";
import { eventGroups, lagosToday, safeHref } from "../lib/chapter-content";
import { chapter, Masthead } from "../Masthead";
import { RetryButton } from "../RetryButton";
import { SiteFooter } from "../SiteFooter";

export const metadata: Metadata = {
  title: "Events | GDGOC LASU",
  description: "See the GDGOC LASU calendar, find upcoming workshops, study jams and build days, and browse past chapter events.",
};

const heading = "text-3xl font-black sm:text-5xl";

function EventCard({ event, past }: { event: GdgEvent; past?: boolean }) {
  const href = safeHref(event.cta?.href);
  const details = [["Time", event.time], ["Duration", event.duration], ["Format", event.format], ["Venue", event.venue], ["Seats", event.seats]]
    .filter(([, value]) => value);
  return (
    <li id={`event-${event.id}`} className="grid scroll-mt-5 content-start overflow-hidden rounded-2xl border-2 bg-white">
      <header className="grid gap-1 border-b-2 p-5 sm:px-7" style={{ background: `color-mix(in srgb, ${event.color} 28%, white)` } as CSSProperties}>
        <p className="font-bold">{event.label}</p>
        <p className="text-xl font-black">{event.date}</p>
        {event.dateNote && !past && <p>{event.dateNote}</p>}
      </header>
      <div className="grid gap-4 p-5 sm:p-7">
        <h3 className="text-2xl leading-tight font-black [overflow-wrap:anywhere] sm:text-3xl">{event.title}</h3>
        <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{event.summary}</p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          {details.map(([term, value]) => <div key={term}><dt className="text-sm text-neutral-700">{term}</dt><dd className="font-bold [overflow-wrap:anywhere]">{value}</dd></div>)}
        </dl>
        {event.highlights.length > 0 && <ul className="grid list-disc gap-1 pl-5">{event.highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
        {href && !(past && href === "/register") && <Link className="mt-1 w-fit rounded-full bg-[var(--ink)] px-5 py-3 font-bold text-white! hover:underline" href={href}>{event.cta.label}</Link>}
      </div>
    </li>
  );
}

function EventSection({ id, title, events, empty, past }: { id: string; title: string; events: GdgEvent[]; empty?: string; past?: boolean }) {
  if (!events.length && !empty) return null;
  return <section className="grid grid-cols-[minmax(0,1fr)] gap-6" aria-labelledby={id}>
    <h2 id={id} className={heading}>{title}</h2>
    {events.length ? <ul className="grid gap-5 md:grid-cols-2">{events.map((event) => <EventCard key={event.id} event={event} past={past} />)}</ul>
      : <p className="rounded-xl border bg-white p-5">{empty}</p>}
  </section>;
}

async function EventSchedule() {
  await connection();
  const events = await readEvents();
  if (events === null) return <p role="alert" className="rounded-xl border bg-white p-5">Couldn’t load events. <RetryButton />.</p>;
  const today = lagosToday();
  const { upcoming, open, past } = eventGroups(events, today);
  return <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
    <section className="grid grid-cols-[minmax(0,1fr)] gap-6" aria-labelledby="calendar">
      <h2 id="calendar" className={heading}>What’s on, and when</h2>
      <EventCalendar events={events} openOn={today} />
    </section>
    <EventSection id="upcoming" title="Upcoming events" events={upcoming} empty="No dated events are coming up right now. Join the chapter to hear about the next one." />
    <EventSection id="open" title="Open any time" events={open} />
    <EventSection id="past" title="Past events" events={past} past />
  </div>;
}

export default function EventsPage() {
  return <>
    <Masthead page="events" />
    <main id="main">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-12 px-[var(--gutter)] pt-15 pb-20">
        <header className="grid gap-3">
          <h1 className="text-5xl leading-none font-black tracking-tight sm:text-7xl">Chapter events</h1>
          <p className="max-w-xl text-lg">Find the next GDGOC LASU meetup, workshop or build day.</p>
          <a className="w-fit font-bold underline underline-offset-4" href={`${chapter}#data-block-for-upcomingEvents-Z6QAvnSeCT`}>Official GDG calendar</a>
        </header>
        <Suspense fallback={<p role="status">Loading events…</p>}><EventSchedule /></Suspense>
        <section className="grid grid-cols-[minmax(0,1fr)] gap-6" aria-labelledby="formats">
          <h2 id="formats" className={heading}>The kinds of events we run</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {eventFormats.map(({ id, title, description, color }) => <li key={id} className="grid content-start gap-2 rounded-2xl border-2 p-5" style={{ background: `color-mix(in srgb, ${color} 24%, white)` }}>
              <h3 className="text-xl leading-tight font-black">{title}</h3><p>{description}</p>
            </li>)}
          </ul>
        </section>
      </div>
    </main>
    <SiteFooter />
  </>;
}
