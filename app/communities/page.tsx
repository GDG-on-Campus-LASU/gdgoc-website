import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import SplitHero from '../components/SplitHero';
import { TileGrid } from '../components/HeroArt';
import ScrollReveal from '../components/ScrollReveal';
import { communities } from '../data/communities';
import { campuses } from '../data/campuses';
import { GDG_COMMUNITY_URL } from '../data/contact';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Communities | GDGOC LASU',
  description:
    'The groups inside GDG on Campus LASU — software engineering, cloud and security, data and AI, design and product. Join as many as you like.',
};

export default function CommunitiesPage() {
  return (
    <main className={styles.main}>
      <SplitHero
        eyebrow="Communities"
        titleStart="Pick a block. Build your"
        highlight="wall"
        subtitle="The chapter is made of smaller groups, each with its own people, sessions and chat. You're not limited to one — stack as many as you have time for."
        actions={
          <>
            <Link href="/tracks" className="btn-primary">
              See the learning paths
            </Link>
            <Link href="/events" className="btn-outline">
              What&apos;s coming up
            </Link>
          </>
        }
        visual={
          <TileGrid
            isWall
            sticker="Join as many as you like"
            tiles={communities.map((community) => ({
              label: community.name,
              tint: community.tint,
              note: community.doing,
            }))}
          />
        }
        strip={[
          { label: 'Communities', value: String(communities.length) },
          { label: 'Campuses', value: String(campuses.length) },
          { label: 'To join', value: 'Free' },
          { label: 'How many you can join', value: 'All' },
        ]}
      />

      {/* ── THE WALL ── */}
      <section className={styles.wallSection}>
        <div className="container">
          <div className={styles.wall}>
            {/* The course span class goes on ScrollReveal: that wrapper is the
                grid item, so the article inside only fills the cell. */}
            {communities.map((community, i) => (
              <ScrollReveal
                key={community.id}
                delay={i * 80}
                className={styles[`course${i % 4}`]}
              >
                <article
                  className={styles.brick}
                  style={
                    {
                      '--brick-color': community.color,
                      '--brick-tint': community.tint,
                    } as CSSProperties
                  }
                >
                  <div className={styles.brickTop}>
                    <span className={styles.brickIndex}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h2 className={styles.brickName}>{community.name}</h2>
                  </div>

                  <p className={styles.brickBlurb}>{community.blurb}</p>

                  <p className={styles.brickDoing}>{community.doing}</p>

                  <a
                    href={community.joinUrl || GDG_COMMUNITY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.joinLink}
                  >
                    Join the group
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </article>
              </ScrollReveal>
            ))}

            {/* Closing block — the wall is not finished */}
            <ScrollReveal delay={communities.length * 80} className={styles.courseOpen}>
              <article className={`${styles.brick} ${styles.brickOpen}`}>
                <div className={styles.brickTop}>
                  <span className={styles.brickIndex}>+</span>
                  <h2 className={styles.brickName}>Yours?</h2>
                </div>
                <p className={styles.brickBlurb}>
                  Robotics, game dev, technical writing, open source — if enough people want
                  it and someone will run it, it becomes a block on this wall.
                </p>
                <p className={styles.brickDoing}>Propose a community</p>
                <Link href="/contact" className={styles.joinLink}>
                  Tell us about it
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </article>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className={`${styles.howSection} section-dark`}>
        <div className="container">
          <div className={styles.howGrid}>
            <ScrollReveal>
              <div>
                <p className={styles.howEyebrow}>How membership works</p>
                <h2 className={`${styles.howTitle} heading-font`}>
                  One chapter, many rooms
                </h2>
                <p className={styles.howText}>
                  Joining the chapter gets you into everything. The communities are just
                  where the specific conversations happen — you can sit in all four, leave
                  one and come back next term, or start in the one you know nothing about.
                </p>
                <div className={styles.campusRow}>
                  {campuses.map((campus) => (
                    <span
                      key={campus.id}
                      className={styles.campusTag}
                      style={{ '--campus-color': campus.color } as CSSProperties}
                    >
                      {campus.name}
                    </span>
                  ))}
                  <span className={styles.campusNote}>— every group runs across all three</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div className={styles.howCard}>
                <h3 className={styles.howCardTitle}>Not sure where to start?</h3>
                <p className={styles.howCardText}>
                  Pick the one you are most curious about this week and give it a term.
                  The fundamentals transfer between all of them anyway.
                </p>
                <a
                  href={GDG_COMMUNITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary-cream"
                >
                  Join the chapter first
                </a>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </main>
  );
}
