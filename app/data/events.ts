export interface GdgEvent {
  id: string;
  title: string;
  label: string;
  summary: string;
  /** Human status line, e.g. "Applications open now". */
  date: string;
  dateNote: string;
  /**
   * ISO day ("YYYY-MM-DD"). Required for the event to appear on the calendar;
   * leave it out for rolling programmes that have no single date.
   */
  startDate?: string;
  /** Last day for a multi-day event. Omit for single-day events. */
  endDate?: string;
  /** e.g. "4:00 PM WAT". */
  time?: string;
  duration: string;
  format: string;
  venue: string;
  seats: string;
  color: string;
  highlights: string[];
  cta: { label: string; href: string };
}

// Add new events here — the landing teaser, the /events page and the calendar
// all read from this list. Give an event a `startDate` to put it on the calendar.
export const events: GdgEvent[] = [
  {
    id: 'bootcamp-2026',
    title: 'GDGOC LASU Career Bootcamp',
    label: 'Flagship Program',
    summary:
      'Learn in cohorts, ship a real mini-project, and finish with a strong portfolio-ready outcome. Built for beginners and intermediate learners who want direction.',
    date: 'Applications open now',
    dateNote: 'Priority review for early registrants',
    duration: '4 Weeks',
    format: 'Hybrid',
    venue: 'LASU Campuses',
    seats: 'Limited Intake',
    color: 'var(--google-blue)',
    highlights: [
      'Weekly mentor-led sessions and accountability check-ins.',
      'Hands-on tasks across Software, Cloud, AI, and Design tracks.',
      'Final demo day with project showcase and feedback.',
    ],
    cta: { label: 'Secure Your Bootcamp Spot', href: '/register' },
  },
  {
    id: 'builders-jam-2026',
    title: 'Builders Jam 2026',
    label: 'Build Day',
    summary:
      'Three practical sessions in one day: ship a portfolio site, a database-backed web app and a browser game, using Google developer tools and AI-assisted workflows.',
    date: 'Friday, 11 December 2026',
    dateNote: 'Selected participants only — confirmations going out now',
    startDate: '2026-12-11',
    duration: 'One day',
    format: 'To be confirmed',
    venue: 'To be confirmed',
    seats: 'Selected participants',
    color: 'var(--google-red)',
    highlights: [
      'Build and launch your portfolio website with AI.',
      'Build a database-backed app with AI Studio and Cloud SQL.',
      'Build and launch a web-based game, then deploy it.',
    ],
    cta: { label: 'Read the session breakdown', href: '/blog/builders-jam-2026' },
  },
  {
    id: 'builders-jam-preflight',
    title: 'Builders Jam Pre-flight',
    label: 'Setup Session',
    summary:
      'One hour on Google Meet to get your accounts and tools working before the build day — AI Studio, Firebase, and the Google Cloud Console including Cloud SQL.',
    date: 'Wednesday, 9 December 2026',
    dateNote: 'For confirmed Builders Jam participants',
    startDate: '2026-12-09',
    time: '1 hour',
    duration: '1 hour',
    format: 'Virtual — Google Meet',
    venue: 'Google Meet',
    seats: 'Confirmed participants',
    color: 'var(--google-yellow)',
    highlights: [
      'Introduction to Google AI Studio and Firebase.',
      'Google Cloud Console and Cloud SQL walkthrough.',
      'Account setup and access verification, so build day is not spent debugging logins.',
    ],
    cta: { label: 'Read the session breakdown', href: '/blog/builders-jam-2026' },
  },
];

export interface EventFormat {
  id: string;
  title: string;
  description: string;
  color: string;
}

export const eventFormats: EventFormat[] = [
  {
    id: 'workshops',
    title: 'Hands-on Workshops',
    description:
      'Short, practical sessions where you build something end to end instead of only watching slides.',
    color: 'var(--google-blue)',
  },
  {
    id: 'study-jams',
    title: 'Study Jams',
    description:
      'Multi-week guided cohorts working through a curriculum together, with mentors on hand.',
    color: 'var(--google-green)',
  },
  {
    id: 'speaker-sessions',
    title: 'Speaker Sessions',
    description:
      'Engineers, designers and founders share how they actually work, then take your questions.',
    color: 'var(--google-red)',
  },
  {
    id: 'hackathons',
    title: 'Hackathons & Demo Days',
    description:
      'Build in a team against a deadline, then present what you shipped to the community.',
    color: 'var(--google-yellow)',
  },
];
