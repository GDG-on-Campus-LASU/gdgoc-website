'use client';

/**
 * The hooks components actually use.
 *
 * Each one pairs a key from queryKeys with a fetcher from resources, so a
 * component never names an endpoint or a cache key itself.
 */
import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useGoogleAuth } from '../auth/GoogleAuth';
import {
  createSubmission,
  deleteSubmission,
  fetchEvents,
  fetchMySubmission,
  fetchMySubmissions,
  fetchPost,
  fetchPosts,
  fetchTeamMembers,
  fetchTenureSettings,
  sendSubmissionForReview,
  submitTeamProfile,
  updateSubmission,
  withdrawSubmission,
  type SubmissionInput,
  type SubmissionPatch,
  type TeamProfileSubmission,
} from './resources';
import type { ApiError } from './client';
import type { GdgEvent, Post, PostMeta, Submission, TeamMember, TenureSettings } from './types';

/**
 * Members for one session.
 *
 * Pass nothing and the API serves whichever session it considers current.
 * That is the right default for the homepage and the directory's first paint:
 * when the committee rolls over, the site follows the API setting without a
 * code change.
 */
export function useTeamMembers(tenure?: string): UseQueryResult<TeamMember[], ApiError> {
  return useQuery({
    queryKey: queryKeys.team.list(tenure),
    queryFn: () => fetchTeamMembers(tenure ? { tenure } : {}),
  });
}

/**
 * Which sessions exist, which one is shown and which one is being collected.
 *
 * Longer staleness than the member lists: this changes once a year, when
 * somebody flips a setting on the API.
 */
export function useTenureSettings(): UseQueryResult<TenureSettings, ApiError> {
  return useQuery({
    queryKey: queryKeys.tenure.settings(),
    queryFn: fetchTenureSettings,
    staleTime: 10 * 60_000,
  });
}

export function useEvents(): UseQueryResult<GdgEvent[], ApiError> {
  return useQuery({
    queryKey: queryKeys.events.list(),
    queryFn: fetchEvents,
  });
}

export function usePosts(): UseQueryResult<{ posts: PostMeta[]; categories: string[] }, ApiError> {
  return useQuery({
    queryKey: queryKeys.posts.list(),
    queryFn: fetchPosts,
  });
}

export function usePost(slug: string): UseQueryResult<Post, ApiError> {
  return useQuery({
    queryKey: queryKeys.posts.detail(slug),
    queryFn: () => fetchPost(slug),
    enabled: slug.length > 0,
  });
}

/**
 * Sends a profile to the review queue.
 *
 * It invalidates the team queries on success, which is correct but will not
 * change anything visible yet: a submission is pending until a lead approves
 * it, so the directory is right to keep showing what it showed before. The
 * invalidation is there so this still behaves when approval is what triggers
 * the refetch.
 */
export function useSubmitTeamProfile() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, TeamProfileSubmission>({
    mutationFn: submitTeamProfile,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.all });
    },
  });
}

export function useMySubmissions(): UseQueryResult<Submission[], ApiError> {
  const { credential } = useGoogleAuth();
  return useQuery({
    queryKey: queryKeys.submissions.mine(),
    queryFn: () => fetchMySubmissions(credential as string),
    enabled: credential !== null,
    refetchOnMount: true,
  });
}

export function useMySubmission(id: string): UseQueryResult<Submission, ApiError> {
  const { credential } = useGoogleAuth();
  return useQuery({
    queryKey: queryKeys.submissions.detail(id),
    queryFn: () => fetchMySubmission(credential as string, id),
    enabled: credential !== null && id.length > 0,
    refetchOnMount: true,
  });
}

function useSubmissionMutation<Variables>(
  run: (credential: string, variables: Variables) => Promise<Submission | void>,
) {
  const { credential } = useGoogleAuth();
  const queryClient = useQueryClient();

  return useMutation<Submission | void, ApiError, Variables>({
    mutationFn: (variables) => {
      if (!credential) throw new Error('Sign in with Google first.');
      return run(credential, variables);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.submissions.all });
    },
  });
}

export function useCreateSubmission() {
  return useSubmissionMutation<SubmissionInput>((credential, input) =>
    createSubmission(credential, input),
  );
}

export function useUpdateSubmission() {
  return useSubmissionMutation<{ id: string; patch: SubmissionPatch }>(
    (credential, { id, patch }) => updateSubmission(credential, id, patch),
  );
}

export function useSendSubmissionForReview() {
  return useSubmissionMutation<string>((credential, id) =>
    sendSubmissionForReview(credential, id),
  );
}

export function useWithdrawSubmission() {
  return useSubmissionMutation<string>((credential, id) => withdrawSubmission(credential, id));
}

export function useDeleteSubmission() {
  return useSubmissionMutation<string>((credential, id) => deleteSubmission(credential, id));
}
