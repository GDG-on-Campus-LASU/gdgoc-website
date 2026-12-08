/**
 * Shapes the content API actually returns.
 *
 * Verified against a live `GET /team`, `/events` and `/posts` rather than
 * copied from the backend's internals — the backend stores Mongo documents
 * with `_id` and an `accent` name, and maps them to this before responding.
 * What is below is the contract; how it is stored is not our business.
 *
 * Keep these in step with the API. They are hand-written on purpose: a
 * generated client would couple the site to the backend's build, and this
 * surface is small enough that a mismatch shows up immediately in a page.
 */

export const TEAM_CATEGORIES = [
  'leads',
  'technical',
  'design',
  'programs',
  'outreach',
] as const;

export type TeamCategory = (typeof TEAM_CATEGORIES)[number];

export interface TeamSocials {
  linkedin?: string;
  twitter?: string;
  github?: string;
  instagram?: string;
  website?: string;
}

/**
 * Note `color` and `glowColor`, not `accent`: the API resolves its stored
 * accent name into CSS custom-property references, so no value from the
 * database is ever interpolated into a style attribute by us.
 */
export interface TeamMember {
  id: string;
  slug: string;
  name: string;
  role: string;
  category: string;
  color: string;
  glowColor: string;
  image?: string;
  socials: TeamSocials;
  sortOrder: number;
}

export interface EventCta {
  label: string;
  href: string;
}

export interface GdgEvent {
  id: string;
  title: string;
  label: string;
  summary: string;
  date: string;
  dateNote: string;
  duration: string;
  format: string;
  venue: string;
  seats: string;
  color: string;
  highlights: string[];
  cta: EventCta;
}

export interface PostMeta {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  tags: string[];
  readingTime: string;
  draft: boolean;
}

/** A single post also carries its rendered body. */
export interface Post extends PostMeta {
  /**
   * Sanitised server-side by the API before it is sent, which is what makes
   * it safe to pass to dangerouslySetInnerHTML. Do not sanitise again here
   * and do not build this string yourself.
   */
  html: string;
}

// ── envelopes ───────────────────────────────────────────────────────────────

export interface TeamListResponse {
  members: TeamMember[];
}

export interface EventListResponse {
  events: GdgEvent[];
}

export interface PostListResponse {
  posts: PostMeta[];
  categories: string[];
}

export interface PostResponse {
  post: Post;
}

/** Every error body the API produces. */
export interface ApiErrorBody {
  error: string;
  details?: { path: string; message: string }[];
}
