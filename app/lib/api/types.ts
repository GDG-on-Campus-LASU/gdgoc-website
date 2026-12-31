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

/**
 * The committee's teams, in the order the site lists them.
 *
 * Mirrors the API's enum (src/modules/team/repo.ts). `leads` is the campus
 * leadership rather than a team, so the Campus Lead and Community Co-Leads are
 * not filed under whichever team they also help with.
 */
export const TEAM_CATEGORIES = [
  'leads',
  'programs',
  'technical',
  'community',
  'content',
  'mentorship',
  'design',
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
  /** Academic session the person served in, e.g. "2025/2026". */
  tenure: string;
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
  /** ISO day. Needed for the event to appear on the calendar. */
  startDate?: string;
  /** Last ISO day of a multi-day event. */
  endDate?: string;
  /** e.g. "4:00 PM WAT". */
  time?: string;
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
  readingTime: number;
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
  /** Which session the API actually served — it decides, not the caller. */
  tenure: string;
  members: TeamMember[];
}

/**
 * The two tenures are not the same thing, and conflating them is the easy
 * mistake here:
 *
 * - `current` is the committee the public site shows.
 * - `openForSubmissions` is the committee being collected.
 *
 * They differ for most of the year: you keep showing this year's team while
 * next year's is still being assembled. Both are settings on the API, so the
 * site follows a rollover without needing a deploy.
 */
export interface TenureSettings {
  current: string;
  openForSubmissions: string;
  /** Sessions that actually have members, newest first, with counts. */
  tenures: { tenure: string; members: number }[];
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

export const SUBMISSION_STATUSES = [
  'draft',
  'pending',
  'changes_requested',
  'approved',
  'rejected',
] as const;

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export interface Submission {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  markdown?: string;
  status: SubmissionStatus;
  reviewNote: string;
  postSlug: string | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionResponse {
  submission: Submission;
}

export interface SubmissionListResponse {
  submissions: Submission[];
}
