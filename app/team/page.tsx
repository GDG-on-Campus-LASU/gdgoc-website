import type { Metadata } from 'next';
import Link from 'next/link';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import PageHeader from '../components/PageHeader';
import TeamDirectory from './TeamDirectory';
import { makeQueryClient } from '../lib/api/queryClient';
import { queryKeys } from '../lib/api/queryKeys';
import { fetchTeamMembers, fetchTenureSettings } from '../lib/api/resources';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Team | GDGOC LASU',
  description:
    'Meet the organizers, leads and mentors running Google Developer Groups on Campus at Lagos State University across the Ojo and Epe campuses.',
};

/**
 * Rebuilt every 5 minutes, and on demand when the API reports a change.
 *
 * Without this the directory would be fetched only in the browser, and the
 * names would be missing from the HTML a crawler sees.
 */
export const revalidate = 300;

export default async function TeamPage() {
  /**
   * Fetch on the server, then hand the cache to the client.
   *
   * prefetchQuery does not throw — if the API is unreachable at build time the
   * page still renders and the browser retries, which is why a deploy is not
   * coupled to the API being up.
   */
  const queryClient = makeQueryClient();

  // Both in parallel: the directory needs the members, the session switcher
  // needs to know which sessions exist and which one counts as current.
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: queryKeys.team.list(),
      queryFn: () => fetchTeamMembers(),
    }),
    queryClient.prefetchQuery({
      queryKey: queryKeys.tenure.settings(),
      queryFn: fetchTenureSettings,
    }),
  ]);

  return (
    <main className={styles.main}>
      <PageHeader
        eyebrow="Our team"
        title="The minds behind the magic."
        subtitle="Volunteers, every one of them. They plan the sessions, teach the tracks, answer the questions at 11pm and keep two campuses running."
      >
        <Link href="/events" className="btn-primary">
          See what we run
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <a
          href="https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline"
        >
          Join the community
        </a>
      </PageHeader>

      <HydrationBoundary state={dehydrate(queryClient)}>
        <TeamDirectory />
      </HydrationBoundary>

      {/* ── JOIN THE TEAM ── */}
      <section className={`${styles.joinSection} section-dark`}>
        <div className="container">
          <div className={styles.joinCard}>
            <div>
              <p className={styles.joinEyebrow}>Open call</p>
              <h2 className={`${styles.joinTitle} heading-font`}>
                There&apos;s usually room for one more.
              </h2>
              <p className={styles.joinText}>
                We bring on new organizers at the start of each session — facilitators,
                designers, writers, photographers and people who are simply good at getting
                things done. Join the community first, then tell a lead you want in.
              </p>
            </div>
            <a
              href="https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary-cream"
            >
              Get involved
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
