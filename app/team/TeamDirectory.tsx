'use client';

import { useState, type CSSProperties } from 'react';
import { useTeamMembers, useTenureSettings } from '../lib/api/hooks';
import type { TeamMember } from '../lib/api/types';
import styles from './page.module.css';

const AvatarPlaceholder = () => (
  <svg
    className={styles.placeholderAvatar}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/* Order the groups read in, what each area does, and its plate colour.
   Colour belongs to the area, not the card's position, so "blue" always
   means the same part of the chapter. */
const groups: { id: string; title: string; blurb: string; tint: string }[] = [
  { id: 'leads', title: 'Leadership', blurb: 'Set the direction for the chapter and answer for how it runs.', tint: 'var(--tint-yellow)' },
  { id: 'technical', title: 'Technical', blurb: 'Build the chapter\u2019s tools and teach the technical tracks.', tint: 'var(--tint-blue)' },
  { id: 'programs', title: 'Programs', blurb: 'Plan the sessions, bootcamps and events, then make sure they happen.', tint: 'var(--tint-green)' },
  { id: 'community', title: 'Community', blurb: 'Welcome new members and keep two campuses connected.', tint: 'var(--tint-red)' },
  { id: 'content', title: 'Content', blurb: 'Write, film and publish what the chapter shares.', tint: 'var(--tint-blue)' },
  { id: 'mentorship', title: 'Mentorship', blurb: 'Pair members with people who have built it before.', tint: 'var(--tint-green)' },
  { id: 'design', title: 'Design', blurb: 'Give every poster, deck and page its look.', tint: 'var(--tint-red)' },
];

/** Filter tabs, derived from the groups so the two can never drift apart. */
const categories = [{ id: 'all', label: 'All minds' }, ...groups.map((g) => ({ id: g.id, label: g.id === 'leads' ? 'Leads' : g.title }))];

const socialIcons = {
  linkedin: {
    label: 'LinkedIn',
    node: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  twitter: {
    label: 'X',
    node: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.259 5.631 5.905-5.631Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  github: {
    label: 'GitHub',
    node: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </svg>
    ),
  },
  instagram: {
    label: 'Instagram',
    node: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  website: {
    label: 'personal site',
    node: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
} as const;

type SocialKey = keyof typeof socialIcons;
const socialOrder: SocialKey[] = ['linkedin', 'twitter', 'github', 'instagram', 'website'];

function MemberCard({ member, tint }: { member: TeamMember; tint: string }) {
  const links = socialOrder.filter((key) => member.socials[key]);

  return (
    <article className={styles.teamCard} style={{ '--card-tint': tint } as CSSProperties}>
      <div className={styles.cardImageWrapper}>
        {member.image ? (
          // Filenames contain spaces and are served straight from /public,
          // so a plain <img> avoids next/image URL encoding issues.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={member.image} alt={member.name} className={styles.cardImage} loading="lazy" />
        ) : (
          <AvatarPlaceholder />
        )}
      </div>

      <div className={styles.cardContent}>
        <h3 className={styles.cardName}>{member.name}</h3>
        <p className={styles.cardRole}>{member.role}</p>

        {links.length > 0 && (
          <div className={styles.socialLinks}>
            {links.map((key) => (
              <a
                key={key}
                href={member.socials[key]}
                className={styles.socialLink}
                aria-label={`${member.name} on ${socialIcons[key].label}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {socialIcons[key].node}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

const CURRENT_SESSION = 'current';

export default function TeamDirectory() {
  const [activeCategory, setActiveCategory] = useState('all');


  const [activeTenure, setActiveTenure] = useState<string | undefined>(undefined);

  const { data: tenureSettings } = useTenureSettings();
  const shownTenure = activeTenure ?? tenureSettings?.current;

  const otherSessions = (tenureSettings?.tenures ?? [])
    .filter((entry) => entry.tenure !== tenureSettings?.current)
    .sort((a, b) => b.tenure.localeCompare(a.tenure));

  const { data, isPending, isError, error, refetch } = useTeamMembers(activeTenure);

  const members = data ?? [];
  const filteredMembers =
    activeCategory === 'all'
      ? members
      : members.filter((m) => m.category === activeCategory);

  // One section per area, in reading order. A category the API invents that
  // this page has not heard of still shows up, under a generic heading,
  // rather than silently vanishing from the directory.
  const knownIds = new Set(groups.map((g) => g.id));
  const visibleGroups = [
    ...groups,
    {
      id: 'other',
      title: 'Team',
      blurb: 'More of the people keeping the chapter running.',
      tint: 'var(--tint-yellow)',
    },
  ]
    .map((group) => ({
      ...group,
      members: filteredMembers.filter((m) =>
        group.id === 'other' ? !knownIds.has(m.category) : m.category === group.id,
      ),
    }))
    .filter((group) => group.members.length > 0);

  return (
    <section className={styles.directorySection}>
      <div className="container">

        <div className={styles.tenureBar}>
          <label className={styles.tenureLabel} htmlFor="team-session">
            Session
          </label>

          <div className={styles.tenureSelectWrap}>
            <select
              id="team-session"
              className={styles.tenureSelect}
              value={activeTenure ?? CURRENT_SESSION}
              disabled={!tenureSettings}
              onChange={(event) =>
                setActiveTenure(
                  event.target.value === CURRENT_SESSION ? undefined : event.target.value,
                )
              }
            >
              {tenureSettings ? (
                <>
                  <option value={CURRENT_SESSION}>{tenureSettings.current}</option>

                  {otherSessions.map((entry) => (
                    <option key={entry.tenure} value={entry.tenure}>
                      {entry.tenure} ({entry.members})
                    </option>
                  ))}
                </>
              ) : (
                <option value={CURRENT_SESSION}>Loading sessions…</option>
              )}
            </select>
            <svg
              className={styles.tenureChevron}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {activeTenure !== undefined && (
            <span className={styles.tenurePast}>Not the current committee</span>
          )}
        </div>

        <div className={styles.toolbar}>
          <p className={styles.count}>
            {isPending ? (
              'Loading the team…'
            ) : (
              <>
                <strong>{filteredMembers.length}</strong>
                {filteredMembers.length === 1 ? ' person' : ' people'}
              </>
            )}
          </p>

          <div className={styles.filterContainer} role="tablist" aria-label="Filter team by area">
            {categories.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`${styles.filterTab} ${activeCategory === tab.id ? styles.activeTab : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isPending && (
          <div className={styles.teamGrid} aria-busy="true" aria-label="Loading team members">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={styles.cardSkeleton} />
            ))}
          </div>
        )}

        {isError && (
          <div className={styles.loadError} role="alert">
            <p className={styles.loadErrorText}>{error.message}</p>
            <button type="button" className="btn-outline" onClick={() => void refetch()}>
              Try again
            </button>
          </div>
        )}

        {!isPending && !isError && filteredMembers.length === 0 && (
          <p className={styles.loadErrorText}>
            {members.length === 0
              ? `The ${shownTenure ?? 'current'} committee has not been published yet.`
              : 'Nobody in this area yet.'}
          </p>
        )}

        {!isPending &&
          visibleGroups.map((group, index) => (
            <section key={group.id} className={styles.group} aria-labelledby={`group-${group.id}`}>
              <header className={styles.groupHeader}>
                <span className={styles.groupNum} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2 id={`group-${group.id}`} className={styles.groupTitle}>
                    {group.title}
                    <span className={styles.groupCount}>{group.members.length}</span>
                  </h2>
                  <p className={styles.groupBlurb}>{group.blurb}</p>
                </div>
              </header>

              <div className={`${styles.teamGrid} ${group.id === 'leads' ? styles.leadGrid : ''}`}>
                {group.members.map((member) => (
                  <MemberCard key={member.id} member={member} tint={group.tint} />
                ))}
              </div>
            </section>
          ))}
      </div>
    </section>
  );
}
