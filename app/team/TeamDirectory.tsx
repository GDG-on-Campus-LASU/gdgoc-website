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

const tagLabels: Record<string, string> = {
  leads: 'Lead',
  programs: 'Programs',
  technical: 'Technical',
  community: 'Community',
  content: 'Content',
  mentorship: 'Mentorship',
  design: 'Design',
};

const tints = ['var(--tint-blue)', 'var(--tint-red)', 'var(--tint-yellow)', 'var(--tint-green)'];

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

                {(member.socials.linkedin ||
                  member.socials.twitter ||
                  member.socials.github ||
                  member.socials.instagram ||
                  member.socials.website) && (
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
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.259 5.631 5.905-5.631Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
                    {member.socials.instagram && (
                      <a href={member.socials.instagram} className={styles.socialLink} aria-label={`${member.name} on Instagram`} target="_blank" rel="noopener noreferrer">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                      </a>
                    )}
                    {member.socials.website && (
                      <a href={member.socials.website} className={styles.socialLink} aria-label={`${member.name}'s personal site`} target="_blank" rel="noopener noreferrer">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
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
