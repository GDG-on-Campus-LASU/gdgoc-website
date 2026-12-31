import assert from "node:assert/strict";
import test from "node:test";
import { chapterEventLinks, eventFromPage, memberCount, mergeEvents, tidyEvents } from "../app/lib/gdg-events.ts";

const base = "https://gdg.community.dev/events/details/google-gdg-on-campus-lagos-state-university-ojo-nigeria-presents-";
const page = (data) => `<script type="application/ld+json">{"@type":"Organization"}</script><script type="application/ld+json">${JSON.stringify({ "@type": "Event", name: "Build &amp; Ship", startDate: "2027-02-05T23:30:00Z", endDate: "2027-02-06T01:00:00Z", description: "Line one.\nLine two.", eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode", ...data })}</script>`;

test("only this chapter's event links are followed", () => {
  const html = `<a href="${base}build-and-ship/"></a><a href="${base}build-and-ship/"></a><a href="https://gdg.community.dev/events/details/google-gdg-lagos-presents-other/"></a>`;
  assert.deepEqual(chapterEventLinks(html), [`${base}build-and-ship/`]);
});

test("the member total is read from the chapter page", () => {
  assert.equal(memberCount('{"members_count":2814,"member_count_is_at_limit":false}'), 2814);
  for (const html of ["<html></html>", '{"members_count":0}']) assert.equal(memberCount(html), null);
});

test("a GDG page becomes an event on its Lagos date", () => {
  const event = eventFromPage(page({}), `${base}build-and-ship/`);
  assert.equal(event.id, "gdg-build-and-ship");
  assert.equal(event.title, "Build & Ship");
  assert.equal(event.startDate, "2027-02-06");
  assert.equal(event.endDate, undefined);
  assert.equal(event.time, "12:30 AM to 2:00 AM WAT");
  assert.equal(event.summary, "Line one. Line two.");
  assert.deepEqual([event.format, event.venue], ["Virtual", "Online"]);
  assert.equal(eventFromPage(page({ endDate: "2027-02-08T10:00:00Z" }), `${base}x/`).endDate, "2027-02-08");
});

test("cancelled and unreadable pages are told apart", () => {
  assert.equal(eventFromPage(page({ eventStatus: "https://schema.org/EventCancelled" }), `${base}x/`), "cancelled");
  assert.equal(eventFromPage("<html></html>", `${base}x/`), null);
  assert.equal(eventFromPage(page({ startDate: "soon" }), `${base}x/`), null);
});

test("an event the chapter wrote up itself is not shown twice", () => {
  const google = (title, startDate, slug) => ({ title, startDate, cta: { href: base + slug } });
  const own = [{ title: "Builders Jam 2026", startDate: "2026-12-11", cta: { href: "/blog/x" } }, google("Saved", "2026-01-01", "saved")];
  const synced = [google("GDG on Campus LASU Builder Jam", "2026-12-11", "jam"), google("Renamed", "2026-01-02", "saved"), google("LASU Cloud Workshop", "2026-12-11", "cloud")];
  assert.deepEqual(mergeEvents(own, synced).slice(2).map(({ title }) => title), ["LASU Cloud Workshop"]);
});

test("test events and links to missing posts are left out", () => {
  const event = (title, summary, href) => ({ title, summary, cta: { label: "Read", href } });
  const events = [event("Vibe coding", "This is a test", "/x"), event("Testing in React", "Write a test.", "/blog/real"), event("Jam", "Build", "/blog/builders-jam-2026"), event("Other", "Build", "/blog/missing")];
  const tidy = tidyEvents(events, [{ slug: "real" }]);
  assert.deepEqual(tidy.map(({ title }) => title), ["Testing in React", "Jam", "Other"]);
  assert.equal(tidy[0].cta.href, "/blog/real");
  assert.match(tidy[1].cta.href, /^https:.*builder-jam\/$/);
  assert.equal(tidy[2].cta.href, "");
  assert.equal(tidyEvents(events, [{ slug: "builders-jam-2026" }])[1].cta.href, "/blog/builders-jam-2026");
});
