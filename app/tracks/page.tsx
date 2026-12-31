import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import SplitHero from '../components/SplitHero';
import { TileGrid } from '../components/HeroArt';
import ScrollReveal from '../components/ScrollReveal';
import { tracks } from '../data/tracks';
import { Masthead } from '../Masthead';
import { SiteFooter } from '../SiteFooter';
import { GridLight } from "../GridLight";
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Learning Paths | GDGOC LASU',
  description:
    'Four focused learning tracks at GDGOC LASU — Software Engineering, Cloud & Security, Data & AI, and Design & Product. See what you will learn and build in each.',
};

const steps = [
  {
    title: 'Pick a track',
    text: 'Choose the path that matches where you want to end up, not where you are today.',
    color: 'var(--google-blue)',
  },
  {
    title: 'Join a cohort',
    text: 'Learn alongside other LASU students working through the same material.',
    color: 'var(--google-red)',
  },
  {
    title: 'Build the work',
    text: 'Every track is project-led. You finish with something you can actually show.',
    color: 'var(--google-yellow)',
  },
  {
    title: 'Show and share',
    text: 'Present at demo day, get feedback, and help the people coming after you.',
    color: 'var(--google-green)',
  },
];

export default function TracksPage() {
  return (
    <>
    <Masthead page="tracks" />
    <main id="main" className={styles.main}>
      <SplitHero
        eyebrow="Learning pathways"
        titleStart="Choose your"
        highlight="path"
        subtitle="Four focused tracks, each one project-led. Pick the direction you want your career to take and work through it with mentors and a cohort beside you."
        actions={
          <>
            <Link href="/register" className="btn-primary">
              Register for Bootcamp
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/events" className="btn-outline">
              See upcoming events
            </Link>
          </>
        }
        visual={
          <TileGrid
            sticker="Every track is project-led"
            tiles={tracks.map((track) => ({
              label: track.shortTitle,
              tint: `color-mix(in srgb, ${track.bgColor} 24%, #fff)`,
              icon: track.icon,
            }))}
          />
        }
        strip={steps.map((step, i) => ({ value: String(i + 1).padStart(2, '0'), label: step.title }))}
        stripKind="steps"
      />

      {/* ── TRACK DETAIL ── */}
      <section className={styles.tracksSection}>
        <div className="container">
          <div className={styles.trackList}>
            {tracks.map((track, i) => (
              <ScrollReveal key={track.id} delay={i * 60}>
                <article
                  className={styles.trackCard}
                  style={{ '--track-bg': track.bgColor } as CSSProperties}
                >
                  <div className={styles.trackIntro}>
                    <div className={styles.trackHeader}>
                      <div className={styles.trackIconBox}>{track.icon}</div>
                      <div>
                        <p className={styles.trackNumber}>Track {String(i + 1).padStart(2, '0')}</p>
                        <h2 className={styles.trackTitle}>{track.title}</h2>
                      </div>
                    </div>

                    <p className={styles.trackDesc}>{track.description}</p>

                    <div className={styles.chipRow}>
                      {track.tags.map((tag) => (
                        <span key={tag} className={styles.chip}>{tag}</span>
                      ))}
                    </div>

                    <div className={styles.panel}>
                      <p className={styles.panelLabel}>Specialist areas</p>
                      <ul className={styles.specialistList}>
                        {track.specialists.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className={styles.trackDetail}>
                    <div className={styles.panel}>
                      <p className={styles.panelLabel}>What you&apos;ll be able to do</p>
                      <ul className={styles.outcomeList}>
                        {track.outcomes.map((o) => (
                          <li key={o}>{o}</li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.panel}>
                      <p className={styles.panelLabel}>Tools you&apos;ll work with</p>
                      <div className={styles.chipRow}>
                        {track.tools.map((tool) => (
                          <span key={tool} className={styles.chip}>{tool}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className={`${styles.howSection} section-dark`}>
        <GridLight />
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>How it works</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                From picking a track to shipping your first project
              </h2>
              <p className={styles.sectionSubtitle}>
                You don&apos;t need experience to start — just a track and the willingness to show up.
              </p>
            </div>
          </ScrollReveal>

          <div className={styles.stepGrid}>
            {steps.map((step, i) => (
              <ScrollReveal key={step.title} delay={i * 80}>
                <div
                  className={styles.stepCard}
                  style={{ '--step-color': step.color } as CSSProperties}
                >
                  <div className={styles.stepNumber}>{String(i + 1).padStart(2, '0')}</div>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepText}>{step.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className={styles.howActions}>
            <Link href="/register" className="btn-primary-cream">
              Register for the Bootcamp
            </Link>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
