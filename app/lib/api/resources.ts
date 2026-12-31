/** Browser calls to the chapter API. Server pages read it through app/lib/chapter-api.ts. */
import { api } from './client';
import type {
  TenureSettings,
  PostListResponse,
  PostMeta,
  Submission,
  SubmissionListResponse,
  SubmissionResponse,
} from './types';

/** Which sessions exist, which is shown, and which is being collected. */
export async function fetchTenureSettings(): Promise<TenureSettings> {
  const { data } = await api.get<TenureSettings>('/tenure');
  return data;
}

export async function fetchPosts(): Promise<{ posts: PostMeta[]; categories: string[] }> {
  const { data } = await api.get<PostListResponse>('/posts');
  return { posts: data.posts, categories: data.categories };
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

export interface SubmissionInput {
  title: string;
  category: string;
  markdown: string;
  excerpt?: string;
  tags?: string[];
  submit?: boolean;
}

export type SubmissionPatch = Partial<Omit<SubmissionInput, 'submit'>>;

function withCredential(credential: string) {
  return { headers: { Authorization: `Bearer ${credential}` } };
}

export async function createSubmission(
  credential: string,
  input: SubmissionInput,
): Promise<Submission> {
  const { data } = await api.post<SubmissionResponse>(
    '/posts/submissions',
    input,
    withCredential(credential),
  );
  return data.submission;
}

export async function fetchMySubmissions(credential: string): Promise<Submission[]> {
  const { data } = await api.get<SubmissionListResponse>(
    '/posts/submissions/mine',
    withCredential(credential),
  );
  return data.submissions;
}

export async function fetchMySubmission(credential: string, id: string): Promise<Submission> {
  const { data } = await api.get<SubmissionResponse>(
    `/posts/submissions/mine/${encodeURIComponent(id)}`,
    withCredential(credential),
  );
  return data.submission;
}

export async function updateSubmission(
  credential: string,
  id: string,
  patch: SubmissionPatch,
): Promise<Submission> {
  const { data } = await api.patch<SubmissionResponse>(
    `/posts/submissions/mine/${encodeURIComponent(id)}`,
    patch,
    withCredential(credential),
  );
  return data.submission;
}

export async function sendSubmissionForReview(
  credential: string,
  id: string,
): Promise<Submission> {
  const { data } = await api.post<SubmissionResponse>(
    `/posts/submissions/mine/${encodeURIComponent(id)}/submit`,
    undefined,
    withCredential(credential),
  );
  return data.submission;
}

export async function withdrawSubmission(credential: string, id: string): Promise<Submission> {
  const { data } = await api.post<SubmissionResponse>(
    `/posts/submissions/mine/${encodeURIComponent(id)}/withdraw`,
    undefined,
    withCredential(credential),
  );
  return data.submission;
}

export async function deleteSubmission(credential: string, id: string): Promise<void> {
  await api.delete(`/posts/submissions/mine/${encodeURIComponent(id)}`, withCredential(credential));
}

/** Stores a picture for an article and returns its address. As above, the browser sets the multipart Content-Type. */
export async function uploadBlogPicture(credential: string, file: File): Promise<string> {
  const form = new FormData();
  form.set('file', file);
  const { data } = await api.post<{ url: string }>('/uploads/blog', form, withCredential(credential));
  return data.url;
}
