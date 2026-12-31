/**
 * Turns the events from the API into the items a given month should display.
 *
 * Pure date maths, no React — the calendar component just renders what comes
 * back.
 */
import type { GdgEvent } from './api/types';
import { safeHref } from './chapter-content';
import { specialDays, type SpecialDay } from './special-days';

/** One thing shown on one day. */
export interface CalendarItem {
  /** Unique per day — a multi-day event yields a different key each day. */
  key: string;
  id: string;
  kind: 'event' | SpecialDay['kind'];
  /** The ISO day this copy of the item sits on. */
  iso: string;
  title: string;
  color: string;
  summary: string;
  dateLabel: string;
  time?: string;
  venue?: string;
  cta?: { label: string; href: string };
  /** Full programmes link to their expanded card on /events. */
  expandHref?: string;
}

const WEEKDAY_NAMES = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const WEEKDAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export { MONTH_NAMES };

export function toISO(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Local-safe: `new Date("2026-12-11")` parses as UTC and can shift a day. */
export function parseISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

/** Monday-first index: 0 = Monday … 6 = Sunday. */
export function mondayIndex(date: Date) {
  return (date.getDay() + 6) % 7;
}

export function leadingBlanks(year: number, month: number) {
  return mondayIndex(new Date(year, month, 1));
}

export function formatLongDate(iso: string) {
  const d = parseISO(iso);
  return `${WEEKDAY_NAMES[mondayIndex(d)]} ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

function eventToItem(event: GdgEvent, iso: string): CalendarItem {
  return {
    key: `${event.id}-${iso}`,
    id: event.id,
    kind: 'event',
    iso,
    title: event.title,
    color: event.color,
    summary: event.summary,
    dateLabel: event.date,
    time: event.time ?? event.duration,
    venue: event.venue,
    cta: safeHref(event.cta?.href) ? event.cta : undefined,
    expandHref: `/events#event-${event.id}`,
  };
}

function specialToItem({ id, iso, kind, title, note }: SpecialDay): CalendarItem {
  return {
    key: id,
    id,
    kind,
    iso,
    title,
    color: kind === 'holiday' ? 'var(--green)' : 'var(--pink)',
    summary: note,
    dateLabel: formatLongDate(iso),
  };
}

/** Every ISO day an event covers, so multi-day events fill their whole span. */
function eventDays(event: GdgEvent): string[] {
  if (!event.startDate) return [];
  if (!event.endDate) return [event.startDate];

  const days: string[] = [];
  const cursor = parseISO(event.startDate);
  const last = parseISO(event.endDate);
  while (cursor <= last && days.length < 366) {
    days.push(toISO(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export interface BuildArgs {
  events: GdgEvent[];
  year: number;
  month: number;
}

/** ISO day -> the items on it, for one visible month. */
export function buildMonth({
  events,
  year,
  month,
}: BuildArgs): Map<string, CalendarItem[]> {
  const map = new Map<string, CalendarItem[]>();
  const push = (iso: string, item: CalendarItem) => {
    map.set(iso, [...(map.get(iso) ?? []), item]);
  };

  for (const event of events) {
    for (const iso of eventDays(event)) {
      const d = parseISO(iso);
      if (d.getFullYear() !== year || d.getMonth() !== month) continue;
      push(iso, eventToItem(event, iso));
    }
  }

  // Chapter events come first, so a busy day never hides one behind a holiday.
  for (const day of specialDays(year)) {
    if (parseISO(day.iso).getMonth() === month) push(day.iso, specialToItem(day));
  }

  return map;
}

/** Everything in the month in date order, with a multi-day event listed once. */
export function monthAgenda(byDay: Map<string, CalendarItem[]>) {
  const seen = new Set<string>();
  return [...byDay.values()].flat()
    .sort((a, b) => a.iso.localeCompare(b.iso))
    .filter(({ id }) => !seen.has(id) && seen.add(id));
}

/** Open on the next event still to come, or the current month when there is none. */
export function initialMonth(events: GdgEvent[], today: string) {
  const next = events
    .filter((event) => event.startDate && (event.endDate ?? event.startDate) >= today)
    .map((event) => event.startDate!)
    .sort()[0];
  const date = parseISO(next && next > today ? next : today);
  return { year: date.getFullYear(), month: date.getMonth() };
}
