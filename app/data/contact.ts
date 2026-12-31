/**
 * Chapter contact details.
 *
 * The links match the ones on the chapter's GDG page. Any `url` left as an
 * empty string is not shown on the Contact page.
 */

export const GDG_COMMUNITY_URL =
  'https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/';

/** General enquiries address. Leave empty until the chapter has one. */
export const CONTACT_EMAIL = '';

export interface SocialLink {
  id: string;
  label: string;
  /** Empty string = not configured = not rendered anywhere. */
  url: string;
  /** Shown under the label, e.g. a handle. */
  handle: string;
}

export const socials: SocialLink[] = [
  { id: 'x', label: 'X (Twitter)', url: 'https://x.com/gdgoc_lasu', handle: '@gdgoc_lasu' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/gdg-on-campus-lasu', handle: 'GDG on Campus LASU' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/gdgoc_lasu', handle: '@gdgoc_lasu' },
  { id: 'whatsapp', label: 'WhatsApp community', url: 'https://chat.whatsapp.com/KiGTFlGEeNcCXDmGaS4O1p', handle: 'GDG on Campus LASU Community' },
  { id: 'youtube', label: 'YouTube', url: '', handle: '' },
];

/** Only the socials that have actually been filled in. */
export const activeSocials = () => socials.filter((s) => s.url.trim() !== '');

/** Which department to contact for what. */
export interface ContactRoute {
  id: string;
  subject: string;
  team: string;
  detail: string;
  color: string;
}

export const contactRoutes: ContactRoute[] = [
  {
    id: 'join',
    subject: 'Joining the community',
    team: 'Community Management',
    detail: 'Membership, onboarding, getting added to the right campus group.',
    color: 'var(--google-blue)',
  },
  {
    id: 'events',
    subject: 'Events & registration',
    team: 'Programs Team',
    detail: 'Session dates, registration problems, venue and logistics questions.',
    color: 'var(--google-red)',
  },
  {
    id: 'speaking',
    subject: 'Speaking or partnering',
    team: 'Community Leadership',
    detail: 'Sponsorships, partnerships, and offers to speak at or host a session.',
    color: 'var(--google-yellow)',
  },
  {
    id: 'writing',
    subject: 'Writing for the blog',
    team: 'Content Team',
    detail: 'Pitching a post, submitting a draft, or asking for help editing one.',
    color: 'var(--google-green)',
  },
];
