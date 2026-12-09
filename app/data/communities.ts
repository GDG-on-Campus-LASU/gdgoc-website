/**
 * Communities — the sub-groups inside the chapter you can join.
 *
 * ⚠️ OPEN QUESTION from the revamp deck: which communities do we actually list?
 * This is seeded from our four existing learning tracks, which are real. Add,
 * remove or rename entries here and the /communities page follows.
 *
 * `joinUrl` is the group's own link (WhatsApp, Discord, a GDG sub-group…).
 * Leave it empty and the card falls back to the main community platform.
 */
export interface Community {
  id: string;
  name: string;
  blurb: string;
  /** What you'd actually do in this group, in a few words. */
  doing: string;
  color: string;
  tint: string;
  /** Empty string = fall back to the chapter's community platform page. */
  joinUrl: string;
}

export const communities: Community[] = [
  {
    id: 'software',
    name: 'Software Engineering',
    blurb:
      'Web and mobile builders. Ship something people can open, break it, then fix it together.',
    doing: 'Pair programming · Code review · Build nights',
    color: 'var(--google-blue)',
    tint: 'var(--tint-blue)',
    joinUrl: '',
  },
  {
    id: 'cloud',
    name: 'Cloud & Security',
    blurb:
      'Everything under the application. Deployment, infrastructure, and keeping it standing when it matters.',
    doing: 'Labs · Certification study · Capture the flag',
    color: 'var(--google-red)',
    tint: 'var(--tint-red)',
    joinUrl: '',
  },
  {
    id: 'data',
    name: 'Data & AI',
    blurb:
      'From a messy spreadsheet to a working model. Analysis, machine learning, and the honest work in between.',
    doing: 'Notebook jams · Paper reading · Model demos',
    color: 'var(--google-yellow)',
    tint: 'var(--tint-yellow)',
    joinUrl: '',
  },
  {
    id: 'design',
    name: 'Design & Product',
    blurb:
      'Decide what gets built and how it should feel before a line of code exists. Research, interfaces, prototypes.',
    doing: 'Design critique · Figma jams · User interviews',
    color: 'var(--google-green)',
    tint: 'var(--tint-green)',
    joinUrl: '',
  },
];
