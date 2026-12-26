import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import SplitHero from '../components/SplitHero';
import { NoteCard } from '../components/HeroArt';
import ScrollReveal from '../components/ScrollReveal';
import { Sparkle } from '../components/Doodles';
import { tracks } from '../data/tracks';
import { campuses } from '../data/campuses';
import { GDG_COMMUNITY_URL } from '../data/contact';
import styles from './page.module.css';
import { MapPin } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Join the Community | GDGOC LASU',
  description:
    'How to join Google Developer Groups on Campus at Lagos State University — free, open to every department, across the Ojo, Epe and Ikeja campuses.',
};

const steps = [
  {
    title: 'Join the community platform',
    body: 'This is the official register. Create a free account, find GDG on Campus LASU and hit join — it takes about two minutes and it is how you get event invitations.',
    color: 'var(--google-blue)',
  },
  {
    title: 'Tell us your campus',
    body: 'Ojo, Epe or Ikeja. We will point you at the right group chat so you are hearing about the sessions that are actually near you.',
    color: 'var(--google-red)',
  },
  {
    title: 'Pick a track',
    body: 'Four to choose from. You are not locked in — but committing to one for a term is how you actually get somewhere, rather than sampling everything and finishing nothing.',
    color: 'var(--google-yellow)',
  },
  {
    title: 'Show up to the next session',
    body: 'That is genuinely it. Come to one thing, meet a few people, and the rest follows much more easily than you expect.',
    color: 'var(--google-green)',
  },
];

const included = [
  'Hands-on workshops and study jams across all four tracks',
  'Mentors who are students a little further along than you',
  'Speaker sessions with people working in the industry',
  'Hackathons and build days, like the Builders Jam',
  'A project you can show to someone at the end of a term',
  'A network that keeps mattering long after you graduate',
];

const myths = [
  {
    myth: '"I need to already know how to code."',
    truth:
      'You do not. Every track starts at the fundamentals and most people in the room are at a similar stage. Turning up knowing nothing is the normal way to start.',
  },
  {
    myth: '"I am not a Computer Science student."',
    truth:
      'Neither are plenty of our members. The chapter is open to every department in the university — some of the best people we have come from outside the sciences entirely.',
  },
  {
    myth: '"It probably costs something."',
    truth:
      'It does not. Membership is free, our sessions are free, and nobody will ask you for money to take part.',
  },
  {
    myth: '"I am too far into my degree to start."',
    truth:
      'Final-year students join and get a lot out of it, often more, because they have a clearer idea of what they want next.',
  },
];

export default function JoinPage() {
  return (
    <main className={styles.main}>
      <SplitHero
        eyebrow="Join the community"
        titleStart="It's free, and it starts with"
        highlight="one click"
        subtitle="GDG on Campus LASU is open to every student at Lagos State University, on any campus, in any department, at any level of experience."
        actions={
          <>
            <a
              href={GDG_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Join on the GDG platform
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 8H13M13 8L9 4M13 8L9 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <Link href="/tracks" className="btn-outline">
              Look at the tracks first
            </Link>
          </>
        }
        visual={
          <NoteCard
            kicker="How to join"
            title="Four steps, about ten minutes"
            items={steps.map((step) => ({ text: step.title }))}
            marker="number"
            sticker="Free for every student"
            backTint="var(--tint-green)"
          />
        }
        strip={[
          { label: 'Cost', value: 'Free' },
          { label: 'Campuses', value: String(campuses.length) },
          { label: 'Learning tracks', value: String(tracks.length) },
          { label: 'Departments', value: 'All' },
        ]}
      />

      {/* ── STEPS ── */}
      <section className={styles.stepsSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.eyebrow}>How it works</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                Four steps, about ten minutes
              </h2>
            </div>
          </ScrollReveal>

          <div className={styles.stepList}>
            {steps.map((step, i) => (
              <ScrollReveal key={step.title} delay={i * 80}>
                <div
                  className={styles.stepCard}
                  style={{ "--step-color": step.color } as CSSProperties}
                >
                  <span className={styles.stepNumber}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.stepBody}>{step.body}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT YOU GET ── */}
      <section className={`${styles.includedSection} section-dark`}>
        <div className="container">
          <div className={styles.includedGrid}>
            <ScrollReveal>
              <div>
                <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>
                  What membership gets you
                </p>
                <h2
                  className={`${styles.sectionTitle} ${styles.titleLight} heading-font`}
                >
                  All of this, for nothing
                </h2>
                <p className={styles.includedIntro}>
                  We are a student chapter, not a bootcamp vendor. Nothing here
                  is paywalled and nothing is upsold.
                </p>
                <div className={styles.trackPills}>
                  {tracks.map((track) => (
                    <span
                      key={track.id}
                      className={styles.trackPill}
                      style={{ "--pill-color": track.color } as CSSProperties}
                    >
                      {track.shortTitle}
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <ul className={styles.includedList}>
                {included.map((item) => (
                  <li key={item}>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 9.5L7 13L14.5 5"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── MYTHS ── */}
      <section className={styles.mythsSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.eyebrow}>Reasons people don&apos;t join</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                And why none of them hold up
              </h2>
            </div>
          </ScrollReveal>

          <div className={styles.mythGrid}>
            {myths.map((item, i) => (
              <ScrollReveal key={item.myth} delay={i * 70}>
                <div className={styles.mythCard}>
                  <p className={styles.mythText}>{item.myth}</p>
                  <p className={styles.truthText}>{item.truth}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className={styles.ctaSection}>
        <div className="container">
          <ScrollReveal>
            <div className={`${styles.ctaCard} on-dark`}>
              <Sparkle className={styles.ctaSparkle} />
              <h2 className={`${styles.ctaTitle} heading-font`}>
                Whichever campus you&apos;re on.
              </h2>
              <div className={styles.ctaCampuses}>
                {campuses.map((campus) => (
                  <span key={campus.id} className={styles.ctaCampus}>
                    <MapPin aria-hidden="true" size={16} />
                    {campus.name}
                  </span>
                ))}
              </div>
              <p className={styles.ctaText}>
                Join the chapter on the official platform, then come and find us
                at the next session. If you get stuck anywhere in the process,
                the contact page will get you to a human.
              </p>
              <div className={styles.ctaActions}>
                <a
                  href={GDG_COMMUNITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Join GDGOC LASU
                </a>
                <Link href="/contact" className="btn-outline">
                  Talk to someone first
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
