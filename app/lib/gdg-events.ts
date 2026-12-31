import type { GdgEvent } from "./api/types";

const eventLink = /https:\/\/gdg\.community\.dev\/events\/details\/google-gdg-on-campus-lagos-state-university-ojo-nigeria-presents-[a-z0-9-]+/g;

/** The chapter's own events linked from its public GDG page. */
export function chapterEventLinks(html: string) {
  return [...new Set(html.match(eventLink) ?? [])].map((href) => `${href}/`);
}

/** The chapter's member total. Its public page shows the number but not who the members are. */
export function memberCount(html: string) {
  const count = Number(/"members_count":(\d{1,7})\b/.exec(html)?.[1]);
  return count > 0 ? count : null;
}

const entities: Record<string, string> = { "&amp;": "&", "&quot;": '"', "&#39;": "'", "&#x27;": "'", "&nbsp;": " ", "&lt;": "<", "&gt;": ">" };
const plain = (value: unknown) => typeof value === "string"
  ? value.replace(/&(?:amp|quot|#39|#x27|nbsp|lt|gt);/g, (entity) => entities[entity]).replace(/\s+/g, " ").trim() : "";

const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos", dateStyle: "short" });
const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });
const formats: Record<string, string> = { OnlineEventAttendanceMode: "Virtual", OfflineEventAttendanceMode: "In person", MixedEventAttendanceMode: "Hybrid" };

/** Reads the schema.org summary on a GDG event page. "cancelled" and null (no readable event) are different: only one is news. */
export function eventFromPage(html: string, href: string): GdgEvent | "cancelled" | null {
  for (const [, json] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(json); } catch { continue; }
    if (data?.["@type"] !== "Event") continue;
    if (String(data.eventStatus).endsWith("EventCancelled")) return "cancelled";
    const start = Date.parse(data.startDate), end = Date.parse(data.endDate);
    const title = plain(data.name).slice(0, 200);
    if (!title || Number.isNaN(start)) return null;
    const startDate = day.format(start), endDate = Number.isNaN(end) ? startDate : day.format(end);
    const severalDays = endDate > startDate;
    const format = formats[String(data.eventAttendanceMode).split("/").pop()!] ?? "";
    return {
      id: `gdg-${href.split("-presents-")[1].replace(/\/$/, "")}`,
      title,
      label: "Chapter event",
      summary: plain(data.description).slice(0, 600),
      date: severalDays ? `${longDate.format(start)} to ${longDate.format(end)}` : longDate.format(start),
      dateNote: "",
      startDate,
      ...(severalDays ? { endDate } : {}),
      time: `${clock.format(start)}${Number.isNaN(end) || severalDays ? "" : ` to ${clock.format(end)}`} WAT`.replace(/\u202f/g, " "),
      duration: "",
      format,
      venue: plain(data.location?.name).slice(0, 200) || (format === "Virtual" ? "Online" : ""),
      seats: "",
      color: "var(--google-blue)",
      highlights: [],
      cta: { label: "See the event page", href },
    };
  }
  return null;
}

const testText = /^(?:this is (?:just )?)?(?:a )?test(?:ing)?(?: event)?[.!]?$/i;
/** Where to send visitors while a blog post an event links to hasn't been written. */
const insteadOfPost: Record<string, string> = {
  "/blog/builders-jam-2026": "https://gdg.community.dev/events/details/google-gdg-on-campus-lagos-state-university-ojo-nigeria-presents-gdg-on-campus-lasu-builder-jam/",
};

/** Leaves out events entered as a test, and replaces or removes links to blog posts that don't exist. Null means the posts couldn't be read. */
export function tidyEvents(events: readonly GdgEvent[], posts: readonly { slug: string }[] | null) {
  return events.filter(({ title, summary }) => !testText.test(title.trim()) && !testText.test(summary.trim())).map((event) => {
    const slug = /^\/blog\/([^/?#]+)$/.exec(event.cta?.href ?? "")?.[1];
    if (!slug || posts?.some((post) => post.slug === slug) || (!posts && !insteadOfPost[event.cta.href])) return event;
    const href = insteadOfPost[event.cta.href] ?? "";
    return { ...event, cta: { label: href ? "See the event page" : event.cta.label, href } };
  });
}

const commonWords = new Set(["gdg", "gdgoc", "lasu", "campu", "and", "the", "for", "with", "event", "session", "workshop", "community", "chapter"]);
const titleWords = (title: string) => title.toLowerCase().split(/[^a-z]+/).map((word) => word.replace(/s$/, "")).filter((word) => word.length > 2 && !commonWords.has(word));

/** Adds Google's events to the chapter's own, leaving out any the chapter has already written up under a similar name on the same day. */
export function mergeEvents(own: readonly GdgEvent[], synced: readonly GdgEvent[]) {
  return [...own, ...synced.filter((event) => !own.some((mine) => mine.cta?.href === event.cta.href
    || (mine.startDate === event.startDate && titleWords(mine.title).some((word) => titleWords(event.title).includes(word)))))];
}
