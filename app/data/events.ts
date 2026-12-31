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
