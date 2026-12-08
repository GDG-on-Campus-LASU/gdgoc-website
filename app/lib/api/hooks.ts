'use client';

/**
 * The hooks components actually use.
 *
 * Each one pairs a key from queryKeys with a fetcher from resources, so a
 * component never names an endpoint or a cache key itself.
 */
import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import {
  fetchEvents,
  fetchPost,
  fetchPosts,
  fetchTeamMembers,
  submitTeamProfile,
  type TeamProfileSubmission,
} from './resources';
import type { ApiError } from './client';
import type { GdgEvent, Post, PostMeta, TeamCategory, TeamMember } from './types';

export function useTeamMembers(category?: TeamCategory): UseQueryResult<TeamMember[], ApiError> {
  return useQuery({
    queryKey: queryKeys.team.list(category),
    queryFn: () => fetchTeamMembers(category),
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
