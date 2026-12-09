/**
 * One function per endpoint, each returning the useful part of the response.
 *
 * Separate from the hooks so a server component can prefetch with the same
 * function the browser later refetches with. If the two used different code,
 * hydration would be comparing data fetched two different ways.
 */
import { api } from './client';
import type {
  EventListResponse,
  TenureSettings,
  GdgEvent,
  Post,
  PostListResponse,
  PostMeta,
  PostResponse,
  TeamCategory,
  TeamListResponse,
  TeamMember,
} from './types';

/**
 * Members for one session.
 *
 * Omit `tenure` and the API serves whichever session it considers current —
 * deliberately, so the site does not hard-code a year that has to be chased
 * every August.
 */
export async function fetchTeamMembers(
  options: { tenure?: string; category?: TeamCategory } = {},
): Promise<TeamMember[]> {
  const { data } = await api.get<TeamListResponse>('/team', {
    params: {
      ...(options.tenure ? { tenure: options.tenure } : {}),
      ...(options.category ? { category: options.category } : {}),
    },
  });
  return data.members;
}

/** Which sessions exist, which is shown, and which is being collected. */
export async function fetchTenureSettings(): Promise<TenureSettings> {
  const { data } = await api.get<TenureSettings>('/tenure');
  return data;
}

export async function fetchEvents(): Promise<GdgEvent[]> {
  const { data } = await api.get<EventListResponse>('/events');
  return data.events;
}

export async function fetchPosts(): Promise<{ posts: PostMeta[]; categories: string[] }> {
  const { data } = await api.get<PostListResponse>('/posts');
  return { posts: data.posts, categories: data.categories };
}

export async function fetchPost(slug: string): Promise<Post> {
  const { data } = await api.get<PostResponse>(`/posts/${encodeURIComponent(slug)}`);
  return data.post;
}

// ── writes ──────────────────────────────────────────────────────────────────

export interface TeamProfileSubmission {
  name: string;
  role: string;
  category: string;
  email: string;
  note?: string;
  socials: Partial<Record<'linkedin' | 'github' | 'twitter' | 'instagram' | 'website', string>>;
  photo?: File | null;
}

/**
 * Sends a profile to the review queue.
 *
 * multipart, not JSON, because the photo travels with it. The Content-Type
 * header is deliberately not set: the browser has to add the multipart
 * boundary itself, and naming the type by hand omits it and breaks parsing on
 * the server.
 */
export async function submitTeamProfile(input: TeamProfileSubmission): Promise<void> {
  const form = new FormData();
  form.set('name', input.name);
  form.set('role', input.role);
  form.set('category', input.category);
  form.set('email', input.email);
  if (input.note) form.set('note', input.note);

  for (const [key, value] of Object.entries(input.socials)) {
    const trimmed = value?.trim();
    if (trimmed) form.set(`social_${key}`, trimmed);
  }

  if (input.photo) form.set('photo', input.photo);

  await api.post('/team/submissions', form);
}
