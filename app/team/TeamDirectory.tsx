'use client';

import { useState, type CSSProperties } from 'react';
import { useTeamMembers, useTenureSettings } from '../lib/api/hooks';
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

/**
 * The filter pills. Order and ids match the API's TEAM_CATEGORIES.
 *
 * Labels are the short form: these sit in a row of pills, so "Community
 * Management Team" would wrap and push the row onto three lines. The full team
 * names are on the submission form, where someone is choosing which team they
 * are on and the precision earns its space.
 */
const categories = [
  { id: 'all', label: 'All minds' },
  { id: 'leads', label: 'Leads' },
  { id: 'programs', label: 'Programs' },
  { id: 'technical', label: 'Technical' },
  { id: 'community', label: 'Community' },
  { id: 'content', label: 'Content' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'design', label: 'Design' },
];

/* Short labels for the corner tag on each card. */
const tagLabels: Record<string, string> = {
  leads: 'Lead',
  programs: 'Programs',
  technical: 'Technical',
  community: 'Community',
  content: 'Content',
  mentorship: 'Mentorship',
  design: 'Design',
};

/* Rotating tints so the photo frames read as a set rather than a repeat. */
const tints = ['var(--tint-blue)', 'var(--tint-red)', 'var(--tint-yellow)', 'var(--tint-green)'];

/**
 * The dropdown value standing for "whatever the API calls current".
 *
 * A sentinel rather than the year itself, so the default keeps following the
 * API's `current` setting across a rollover. It cannot collide with a real
 * option: every other value matches ^\d{4}/\d{4}$.
 */
const CURRENT_SESSION = 'current';

export default function TeamDirectory() {
  const [activeCategory, setActiveCategory] = useState('all');

  /**
   * `undefined` means "whatever the API calls current" rather than a hard-coded
   * year. When the committee rolls over, the default follows the API setting
   * with no change here — and the switcher below lets anyone read back through
   * previous sessions.
   */
  const [activeTenure, setActiveTenure] = useState<string | undefined>(undefined);

  const { data: tenureSettings } = useTenureSettings();
  const shownTenure = activeTenure ?? tenureSettings?.current;

  /**
   * Every session the API knows about, newest first.
   *
   * The current one is not in this list: it is the first option in the
   * dropdown under the CURRENT sentinel, so that choosing "current" keeps
   * following whatever the API calls current rather than pinning a year.
   */
  const otherSessions = (tenureSettings?.tenures ?? [])
    .filter((entry) => entry.tenure !== tenureSettings?.current)
    .sort((a, b) => b.tenure.localeCompare(a.tenure));

  /** How many are on the current committee, when the API has said. */
  const currentCount = (tenureSettings?.tenures ?? []).find(
    (entry) => entry.tenure === tenureSettings?.current,
  )?.members;

  /**
   * Live from the content API. The team page prefetches this on the server, so
   * on a normal visit the data is already in the cache and this renders
   * filled in on the first paint rather than flashing a skeleton.
   */
  const { data, isPending, isError, error, refetch } = useTeamMembers(activeTenure);

  const members = data ?? [];
  const filteredMembers =
    activeCategory === 'all'
      ? members
      : members.filter((m) => m.category === activeCategory);

  return (
    <section className={styles.directorySection}>
      <div className="container">
        {/*
          Always rendered, even with one session on record and even before the
          API has answered. It used to appear only once a *past* session
          existed, which meant it vanished whenever the tenure request failed —
          and a control that comes and goes reads as a bug rather than as
          "there is nothing to switch to".
        */}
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
                  <option value={CURRENT_SESSION}>
                    {tenureSettings.current} — current
                    {typeof currentCount === 'number' ? ` (${currentCount})` : ''}
                  </option>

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

            {/* The native arrow is inconsistent across browsers, so the select
                is unstyled-but-bare and this draws the chevron instead. */}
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

        <div className={styles.teamGrid}>
          {filteredMembers.map((member, i) => (
            <article
              key={member.id}
              className={styles.teamCard}
              style={
                {
                  '--card-accent': member.color,
                  '--card-tint': tints[i % tints.length],
                } as CSSProperties
              }
            >
              <div className={styles.cardImageWrapper}>
                {member.image ? (
                  // Filenames contain spaces and are served straight from /public,
                  // so a plain <img> avoids next/image URL encoding issues.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.image}
                    alt={member.name}
                    className={styles.cardImage}
                    loading="lazy"
                  />
                ) : (
                  <AvatarPlaceholder />
                )}
                <span className={styles.cardTag}>{tagLabels[member.category] ?? 'Team'}</span>
              </div>

              <div className={styles.accentBar} aria-hidden="true" />

              <div className={styles.cardContent}>
                <h3 className={styles.cardName}>{member.name}</h3>
                <p className={styles.cardRole}>{member.role}</p>

                {(member.socials.linkedin || member.socials.twitter || member.socials.github) && (
                  <div className={styles.socialLinks}>
                    {member.socials.linkedin && (
                      <a href={member.socials.linkedin} className={styles.socialLink} aria-label={`${member.name} on LinkedIn`} target="_blank" rel="noopener noreferrer">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" />
                        </svg>
                      </a>
                    )}
                    {member.socials.twitter && (
                      <a href={member.socials.twitter} className={styles.socialLink} aria-label={`${member.name} on X`} target="_blank" rel="noopener noreferrer">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                        </svg>
                      </a>
                    )}
                    {member.socials.github && (
                      <a href={member.socials.github} className={styles.socialLink} aria-label={`${member.name} on GitHub`} target="_blank" rel="noopener noreferrer">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                        </svg>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
