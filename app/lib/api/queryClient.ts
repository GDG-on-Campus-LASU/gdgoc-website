/**
 * How a QueryClient is built, and how many of them exist.
 *
 * This matters more than it looks. On the server a QueryClient must never be
 * shared between requests — it is a cache, and a shared one would serve one
 * visitor's data to another. In the browser the opposite is true: exactly one
 * client, or every navigation throws the cache away.
 *
 * So: a fresh client per server render, and a lazily created singleton in the
 * browser. `getQueryClient()` returns the right one for wherever it is called.
 */
import { QueryClient, isServer } from '@tanstack/react-query';
import { ApiError } from './client';

/** Content changes rarely; a minute of staleness avoids refetching on every mount. */
const STALE_TIME_MS = 60_000;

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,

        /**
         * Anything already rendered on the server is, by definition, not stale
         * on arrival. Without this the client refetches every prefetched query
         * immediately on mount and the server work is wasted.
         */
        refetchOnMount: false,

        // Refetching because someone alt-tabbed back is rarely what anyone
        // wants on a content site.
        refetchOnWindowFocus: false,

        retry: (failureCount, error) => {
          // A 4xx will fail again identically; only retry what might recover.
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        // A failed write must not be replayed on its own: the user decides.
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (isServer) return makeQueryClient();

  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
