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
  fetchMySubmission,
  fetchMySubmissions,
  fetchPosts,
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
import type { PostMeta, Submission, TenureSettings } from './types';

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

export function usePosts(): UseQueryResult<{ posts: PostMeta[]; categories: string[] }, ApiError> {
  return useQuery({
    queryKey: queryKeys.posts.list(),
    queryFn: fetchPosts,
  });
}

/** A submission waits for a lead's approval, so nothing visible changes yet. */
export function useSubmitTeamProfile() {
  return useMutation<void, ApiError, TeamProfileSubmission>({ mutationFn: submitTeamProfile });
}

export function useMySubmissions(): UseQueryResult<Submission[], ApiError> {
  const { credential, account } = useGoogleAuth();
  return useQuery({
    queryKey: queryKeys.submissions.mine(account),
    queryFn: () => fetchMySubmissions(credential as string),
    enabled: credential !== null,
    refetchOnMount: true,
  });
}

export function useMySubmission(id: string): UseQueryResult<Submission, ApiError> {
  const { credential, account } = useGoogleAuth();
  return useQuery({
    queryKey: queryKeys.submissions.detail(account, id),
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
