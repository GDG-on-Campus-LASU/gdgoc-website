'use client';

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { useTeamMembers, useTenureSettings } from '../lib/api/hooks';
import GDGMark from '../components/GDGMark';
import { Asterisk, CodeMark, Globe, Sparkle } from '../components/Doodles';
import styles from './TeamHero.module.css';

const COMMUNITY_URL = 'https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/';

/** Tiles on the portrait wall. Six fills the 3 x 2 grid exactly. */
const WALL_SIZE = 6;

const tileTints = ['var(--tint-blue)', 'var(--tint-yellow)', 'var(--tint-red)', 'var(--tint-green)'];
const fallbackMarks: ReactNode[] = [<Asterisk key="a" />, <Globe key="g" />, <CodeMark key="c" />];

/**
 * The masthead for the team page.
 *
 * Deliberately not PageHeader: that component is a title on a paper plate,
 * which every other interior page shares. Here the people are the headline,
 * so the right-hand side is a wall of their actual portraits, and the strip
 * underneath states how big the committee is in numbers pulled from the same
 * cached query the directory below uses (no extra request).
 */
export default function TeamHero() {
  const { data: members = [] } = useTeamMembers();
  const { data: tenureSettings } = useTenureSettings();

  // First six people who have a photo, in the order the API already sorts
  // them. Deterministic on purpose: random picks would differ between the
  // server render and hydration.
  const portraits = members.filter((member) => member.image).slice(0, WALL_SIZE);
  const areas = new Set(members.map((member) => member.category)).size;

  const stats = [
    { value: members.length ? String(members.length) : '—', label: 'Volunteers' },
    { value: areas ? String(areas) : '—', label: 'Areas of work' },
    { value: '2', label: 'Campuses' },
    { value: tenureSettings?.current ?? '—', label: 'Current session' },
  ];

  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            Our team
          </p>

          <h1 className={styles.title}>
            The minds behind the{' '}
            <span className={styles.marked}>
              magic
              <Sparkle className={styles.sparkle} size={40} />
            </span>
            .
          </h1>

          <p className={styles.subtitle}>
            Volunteers, every one of them. They plan the sessions, teach the tracks, answer the
            questions at 11pm and keep two campuses running.
          </p>

          <div className={styles.actions}>
            <Link href="/events" className="btn-primary">
              See what we run
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8H13M13 8L9 4M13 8L9 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <a href={COMMUNITY_URL} target="_blank" rel="noopener noreferrer" className="btn-outline">
              Join the community
            </a>
          </div>
        </div>

        {/* Decorative: the directory below names everyone in text. */}
        <div className={styles.wall} aria-hidden="true">
          {Array.from({ length: WALL_SIZE }).map((_, i) => {
            const member = portraits[i];
            return (
              <div
                key={member?.id ?? `placeholder-${i}`}
                className={styles.tile}
                style={{ '--tile-tint': tileTints[i % tileTints.length] } as CSSProperties}
              >
                {member?.image ? (
                  // Same reasoning as the directory: filenames contain spaces.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={member.image} alt="" className={styles.tileImage} loading="eager" />
                ) : (
                  <span className={styles.tileMark}>{fallbackMarks[i % fallbackMarks.length]}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <dl className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
