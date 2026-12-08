/**
 * The three LASU campuses our chapter runs across.
 *
 * Edit the blurbs and highlights here — the landing page section reads from
 * this list, and `leadName` is matched against `name` in ./team.ts so each
 * campus lead's photo lives in exactly one place.
 */
export interface Campus {
  id: string;
  /** Campus name as it appears in the big display type. */
  name: string;
  /** Short status line, e.g. "Main campus". */
  status: string;
  description: string;
  highlights: string[];
  color: string;
  tint: string;
  leadName: string;
}

export const campuses: Campus[] = [
  {
    id: 'ojo',
    name: 'Ojo',
    status: 'Main campus',
    description:
      'Where the chapter is based. Most of our large gatherings happen here — bootcamp sessions, speaker nights and the bulk of our in-person workshops.',
    highlights: ['Workshops & study jams', 'Speaker sessions'],
    color: 'var(--google-blue)',
    tint: 'var(--tint-blue)',
    leadName: 'Oluwasegun Ojo',
  },
  {
    id: 'epe',
    name: 'Epe',
    status: 'Campus branch',
    description:
      'Epe runs its own sessions so nobody has to make the trip to Ojo to take part. Same tracks, same mentors, same community.',
    highlights: ['Local study groups', 'Hybrid access to every track'],
    color: 'var(--google-red)',
    tint: 'var(--tint-red)',
    leadName: 'Abdulmuiz Najeemdeen',
  },
  {
    id: 'ikeja',
    name: 'Ikeja',
    status: 'Campus branch',
    description:
      'Our Ikeja community keeps things small and regular — meetups, study groups and project check-ins that grow with every session.',
    highlights: ['Meetups & check-ins', 'Project accountability'],
    color: 'var(--google-green)',
    tint: 'var(--tint-green)',
    leadName: 'Akinwale Olamitunji',
  },
];
