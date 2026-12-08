/**
 * Turns the data sources into the items a given month should display.
 *
 * Pure date maths, no React — the calendar component just renders what comes
 * back. Recurring entries are expanded per visible month rather than up front,
 * so a two-year weekly pattern costs nothing until you scroll to it.
 */
import type { GdgEvent } from '../data/events';
import {
  fixedHolidays,
  type CalendarEntry,
  type EntryKind,
  type Recurrence,
} from '../data/calendar';

/** One thing shown on one day. */
export interface CalendarItem {
  /** Unique per day — a recurring entry yields a different key each occurrence. */
  key: string;
  id: string;
  title: string;
  kind: EntryKind;
  color: string;
  summary: string;
  dateLabel: string;
  time?: string;
  venue?: string;
  cta?: { label: string; href: string };
  /** Full programmes link to their expanded card on /events. */
  expandHref?: string;
  /** e.g. "Every Wednesday" — shown in the popup for recurring entries. */
  repeatLabel?: string;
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

function ordinal(n: number) {
  return ['first', 'second', 'third', 'fourth', 'fifth'][n - 1] ?? `${n}th`;
}

function repeatLabel(r: Recurrence) {
  if (r.freq === 'weekly') return `Every ${WEEKDAY_NAMES[r.weekday]}`;
  const nth = r.nth ?? 1;
  const which = nth === -1 ? 'last' : ordinal(nth);
  return `The ${which} ${WEEKDAY_NAMES[r.weekday]} of every month`;
}

/** Which days of the given month a recurrence lands on. */
function occurrencesInMonth(r: Recurrence, year: number, month: number): string[] {
  const from = parseISO(r.from);
  const until = parseISO(r.until);
  const total = daysInMonth(year, month);
  const matches: string[] = [];

  for (let day = 1; day <= total; day += 1) {
    const date = new Date(year, month, day);
    if (date < from || date > until) continue;
    if (mondayIndex(date) !== r.weekday) continue;
    matches.push(toISO(year, month, day));
  }

  if (r.freq === 'weekly') return matches;

  // Monthly: keep only the nth (or last) matching weekday.
  if (matches.length === 0) return [];
  const nth = r.nth ?? 1;
  const picked = nth === -1 ? matches[matches.length - 1] : matches[nth - 1];
  return picked ? [picked] : [];
}

function eventToItem(event: GdgEvent, iso: string): CalendarItem {
  return {
    key: `${event.id}-${iso}`,
    id: event.id,
    title: event.title,
    kind: 'session',
    color: event.color,
    summary: event.summary,
    dateLabel: event.date,
    time: event.time ?? event.duration,
    venue: event.venue,
    cta: event.cta,
    expandHref: `/events#${event.id}`,
  };
}

function entryToItem(entry: CalendarEntry, iso: string): CalendarItem {
  return {
    key: `${entry.id}-${iso}`,
    id: entry.id,
    title: entry.title,
    kind: entry.kind,
    color: entry.color,
    summary: entry.summary,
    dateLabel: formatLongDate(iso),
    time: entry.time,
    venue: entry.venue,
    cta: entry.cta,
    repeatLabel: entry.recurrence ? repeatLabel(entry.recurrence) : undefined,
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
  entries: CalendarEntry[];
  year: number;
  month: number;
  includeHolidays: boolean;
}

/** ISO day -> the items on it, for one visible month. */
export function buildMonth({
  events,
  entries,
  year,
  month,
  includeHolidays,
}: BuildArgs): Map<string, CalendarItem[]> {
  const map = new Map<string, CalendarItem[]>();
  const push = (iso: string, item: CalendarItem) => {
    map.set(iso, [...(map.get(iso) ?? []), item]);
  };

  if (includeHolidays) {
    for (const holiday of fixedHolidays) {
      if (holiday.month - 1 !== month) continue;
      const iso = toISO(year, month, holiday.day);
      push(iso, {
        key: `${holiday.id}-${iso}`,
        id: holiday.id,
        title: holiday.title,
        kind: 'holiday',
        color: 'var(--text-on-cream-muted)',
        summary: 'Public holiday in Nigeria. We do not usually run sessions on these days.',
        dateLabel: formatLongDate(iso),
      });
    }
  }

  for (const entry of entries) {
    if (entry.date) {
      const d = parseISO(entry.date);
      if (d.getFullYear() === year && d.getMonth() === month) {
        push(entry.date, entryToItem(entry, entry.date));
      }
    }
    if (entry.recurrence) {
      for (const iso of occurrencesInMonth(entry.recurrence, year, month)) {
        push(iso, entryToItem(entry, iso));
      }
    }
  }

  for (const event of events) {
    for (const iso of eventDays(event)) {
      const d = parseISO(iso);
      if (d.getFullYear() !== year || d.getMonth() !== month) continue;
      push(iso, eventToItem(event, iso));
    }
  }

  // Programmes first, then sessions and deadlines, holidays last.
  const weight: Record<EntryKind, number> = { session: 0, deadline: 1, holiday: 2 };
  for (const [iso, items] of map) {
    map.set(iso, [...items].sort((a, b) => weight[a.kind] - weight[b.kind]));
  }

  return map;
}

/** The month to open on: the next month that has anything, else the first. */
export function initialMonth(events: GdgEvent[], entries: CalendarEntry[]) {
  const dates = [
    ...events.map((e) => e.startDate),
    ...entries.map((e) => e.date),
  ].filter((d): d is string => Boolean(d));

  if (dates.length === 0) {
    const firstPattern = entries.find((e) => e.recurrence)?.recurrence?.from;
    if (firstPattern) {
      const d = parseISO(firstPattern);
      return { year: d.getFullYear(), month: d.getMonth() };
    }
    return { year: 2026, month: 11 };
  }

  const earliest = parseISO(dates.sort()[0]);
  return { year: earliest.getFullYear(), month: earliest.getMonth() };
}
