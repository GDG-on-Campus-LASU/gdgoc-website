/**
 * The submission route.
 *
 * A server wrapper over the form, for one reason: the page has to name the
 * session it is collecting for, and that comes from the API. Fetching it here
 * puts "2026/2027" in the HTML instead of leaving the heading to change under
 * the reader a moment after the page loads.
 */
import type { Metadata } from 'next';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import SubmitForm from './SubmitForm';
import { makeQueryClient } from '../../lib/api/queryClient';
import { queryKeys } from '../../lib/api/queryKeys';
import { fetchTenureSettings } from '../../lib/api/resources';

export const metadata: Metadata = {
  title: 'Add yourself to the team | GDGOC LASU',
  description:
    'Committee members: submit your profile for the team page. A lead reviews every submission before it appears.',
};

export const revalidate = 300;

export default async function TeamSubmitPage() {
  const queryClient = makeQueryClient();
  await queryClient.prefetchQuery({
    queryKey: queryKeys.tenure.settings(),
    queryFn: fetchTenureSettings,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SubmitForm />
    </HydrationBoundary>
  );
}
