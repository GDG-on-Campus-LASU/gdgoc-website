/**
 * Lighter-weight calendar entries — the things a normal calendar carries that
 * aren't full programmes: recurring sessions, deadlines and public holidays.
 *
 * Full programmes (the bootcamp, Builders Jam) live in ./events.ts and show up
 * on the calendar automatically. Put anything here that doesn't need its own
 * page.
 */

export type EntryKind = 'session' | 'deadline' | 'holiday';

export interface Recurrence {
  freq: 'weekly' | 'monthly';
  /** 0 = Monday … 6 = Sunday, matching the Monday-first grid. */
  weekday: number;
  /** Monthly only: 1 = first such weekday of the month, -1 = the last. */
  nth?: number;
  /** ISO day the pattern starts. */
  from: string;
  /** ISO day the pattern stops. Keep these in sight — expired entries vanish. */
  until: string;
}

export interface CalendarEntry {
  id: string;
  title: string;
  kind: EntryKind;
  summary: string;
  color: string;
  time?: string;
  venue?: string;
  /** A one-off entry: ISO day. Use this OR `recurrence`, not both. */
  date?: string;
  recurrence?: Recurrence;
  cta?: { label: string; href: string };
}

/**
 * ⚠️ CONFIRM OR DELETE: the two recurring sessions below are placeholders so
 * the calendar has a realistic rhythm. Change the day, time and venue to what
 * the chapter actually runs, or remove them — nothing else depends on them.
 */
export const calendarEntries: CalendarEntry[] = [
  {
    id: 'weekly-study-jam',
    title: 'Study Jam',
    kind: 'session',
    summary:
      'Weekly working session. Bring whatever you are stuck on, or pick up the current track material and work through it with everyone else.',
    color: 'var(--google-blue)',
    time: '4:00 PM WAT',
    venue: 'Ojo campus + online',
    recurrence: { freq: 'weekly', weekday: 2, from: '2026-01-14', until: '2027-07-31' },
    cta: { label: 'Join the community', href: '/join' },
  },
  {
    id: 'monthly-community-call',
    title: 'Community Call',
    kind: 'session',
    summary:
      'Monthly all-hands across the three campuses — what shipped, what is coming, and open floor for anyone who wants to show something.',
    color: 'var(--google-green)',
    time: '6:00 PM WAT',
    venue: 'Google Meet',
    recurrence: { freq: 'monthly', weekday: 5, nth: 1, from: '2026-01-01', until: '2027-07-31' },
    cta: { label: 'Join the community', href: '/join' },
  },
  {
    id: 'builders-jam-registration-close',
    title: 'Builders Jam registration closes',
    kind: 'deadline',
    summary:
      'Last day to be considered for a Builders Jam place. Confirmations and setup instructions follow shortly after.',
    color: 'var(--google-red)',
    date: '2026-12-05',
  },
];

/**
 * Nigerian public holidays with FIXED dates.
 *
 * ⚠️ The movable ones — Eid al-Fitr, Eid al-Adha, Maulud, Good Friday and
 * Easter Monday — shift every year and are deliberately NOT listed, because
 * guessing them would put wrong dates on a public page. Add each year's dates
 * here once they are announced.
 */
export const fixedHolidays: { id: string; title: string; month: number; day: number }[] = [
  { id: 'new-year', title: "New Year's Day", month: 1, day: 1 },
  { id: 'workers-day', title: "Workers' Day", month: 5, day: 1 },
  { id: 'democracy-day', title: 'Democracy Day', month: 6, day: 12 },
  { id: 'independence-day', title: 'Independence Day', month: 10, day: 1 },
  { id: 'christmas', title: 'Christmas Day', month: 12, day: 25 },
  { id: 'boxing-day', title: 'Boxing Day', month: 12, day: 26 },
];
