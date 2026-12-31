/**
 * The homepage route.
 *
 * A thin server component whose only job is to fetch on the server and hand
 * the result to the client body. HomeContent has to stay a client component —
 * it runs the rotating hero — so this wrapper is what puts real content in the
 * HTML instead of leaving the browser to fill it in.
 *
 * Keep both files: deleting this one leaves the app with no `/` route at all,
 * which is a 404 rather than an obvious error.
 */
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import HomeContent from './HomeContent';
import { makeQueryClient } from './lib/api/queryClient';
import { queryKeys } from './lib/api/queryKeys';
import { fetchEvents, fetchTeamMembers } from './lib/api/resources';

export const revalidate = 300;

export default async function Home() {
  const queryClient = makeQueryClient();

  // prefetchQuery does not throw: if the API is down the page still renders
  // and the browser retries, so a deploy is not coupled to the API being up.
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: queryKeys.team.list(),
      queryFn: () => fetchTeamMembers(),
    }),
    queryClient.prefetchQuery({
      queryKey: queryKeys.events.list(),
      queryFn: fetchEvents,
    }),
  ]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeContent today={today} />
    </HydrationBoundary>
  );
}
