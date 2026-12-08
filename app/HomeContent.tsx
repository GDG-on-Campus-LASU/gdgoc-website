'use client';

import { useState, useEffect, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ScrollReveal from './components/ScrollReveal';
import AnimatedCounter from './components/AnimatedCounter';
import GDGMark from './components/GDGMark';
import { Squiggle, Sparkle } from './components/Doodles';
import { tracks } from './data/tracks';
import { events } from './data/events';
import { useTeamMembers } from './lib/api/hooks';
import { campuses } from './data/campuses';
import styles from './page.module.css';
import { GraduationCap, Rocket, Users, Trophy } from 'lucide-react';



/* ─── Word-slide-up hero text ─── */
function AnimatedHeroTitle({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <h1 className={styles.heroTitle} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} className={styles.wordWrapper}>
          <span
            className={styles.word}
            style={{ animationDelay: `${0.15 + i * 0.12}s` }}
          >
            {word}
          </span>
        </span>
      ))}
    </h1>
  );
}

/* ─── Infinite Marquee ─── */
function Marquee({ items }: { items: string[] }) {
  const content = [...items, ...items]; // duplicate for seamless loop
  return (
    <div className={styles.marqueeWrapper}>
      <div className={styles.marqueeTrack}>
        {content.map((item, i) => (
          <span key={i} className={styles.marqueeItem}>
            {item}
            <span className={styles.marqueeDot} aria-hidden="true">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Benefits data ─── */
const benefits = [
  {
    color: 'var(--google-blue)',
    icon: <GraduationCap size={24} />,
    title: 'Learn & Grow',
    desc: 'Access to workshops, resources, and mentorship from industry professionals.',
  },
  {
    color: 'var(--google-green)',
    icon: <Rocket size={24} />,
    title: 'Build Projects',
    desc: 'Hands-on experience with real-world projects and cutting-edge technologies.',
  },
  {
    color: 'var(--google-yellow)',
    icon: <Users size={24} />,
    title: 'Network',
    desc: 'Connect with industry professionals, alumni, and passionate peers.',
  },
  {
    color: 'var(--google-red)',
    icon: <Trophy size={24} />,
    title: 'Get Recognized',
    desc: 'Earn certificates, showcase achievements, and build your portfolio.',
  },
];

/* ─── Stats ─── */
const stats = [
  { label: 'Active Members', value: 500, suffix: '+' },
  { label: 'Events Hosted', value: 30, suffix: '+' },
  { label: 'Learning Tracks', value: 4, suffix: '' },
  { label: 'Projects Built', value: 20, suffix: '+' },
];

/* ─── Marquee items ─── */
const marqueeItems = [
  'LEARN', 'CONNECT', 'GROW', 'BUILD', 'INNOVATE', 'DESIGN', 'SHIP',
];

const heroImages = [
  '/HeroBg.jpg',
  '/HeroBg1.jpg',
  '/HeroBg2.jpg',
  '/HeroBg3.jpg',
  '/HeroBg4.jpg',
  '/HeroBg5.jpg',
  '/HeroBg6.jpg',
  '/HeroBg7.jpg',
];

/* ─── FAQ ─── */
const faqs = [
  {
    q: 'Do I need coding experience to join?',
    a: 'No. Every track starts from the fundamentals, and you will be learning alongside other students at a similar stage. What matters is showing up consistently.',
  },
  {
    q: 'Does it cost anything?',
    a: 'No. GDG on Campus LASU is a student community — joining the chapter and attending our sessions is free.',
  },
  {
    q: 'How much time does the bootcamp take?',
    a: 'The Career Bootcamp runs for four weeks in a hybrid format, with weekly mentor-led sessions plus the project work you do between them.',
  },
  {
    q: 'Can I join from Epe or Ikeja?',
    a: 'Yes. We run across all three LASU campuses — Ojo, Epe and Ikeja — each with its own co-lead, and the hybrid format means you can take part from any of them.',
  },
  {
    q: 'What should I bring?',
    a: 'A laptop wherever possible, since every track is hands-on. If access to one is a problem, reach out on our community page and we will help you work something out.',
  },
];

/* ════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════ */
export default function HomeContent() {
  const [flipped, setFlipped] = useState(false);

  /**
   * The committee, live from the content API.
   *
   * app/page.tsx prefetches this on the server and hands over the cache, so
   * this resolves during the server render too — the lead names end up in the
   * HTML, and the browser needs no request of its own. The placeholders below
   * are only reached if that prefetch failed.
   */
  const { data: teamMembers = [], isPending: teamPending } = useTeamMembers();

  const leads = teamMembers.filter((m) => m.category === 'leads').slice(0, 4);

  useEffect(() => {
    const interval = setInterval(() => setFlipped((f) => !f), 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className={styles.main}>

      {/* ── HERO ── */}
      <section id="home" className={styles.hero}>
        <div className={styles.heroDotGrid} aria-hidden="true" />

        <div className={`container ${styles.heroGrid}`}>
          {/* Center content */}
          <div className={styles.heroCenter}>

            {/* Chapter badge */}
            <div className={styles.heroBadge}>
              <GDGMark size={18} />
              Official Google Developer Group on Campus
            </div>

            {/* Word-reveal headline */}
            <AnimatedHeroTitle text="Your tech journey starts here" />

            <Squiggle className={styles.squiggle} />

            <p className={styles.heroSubtitle}>
              Collaborate with designers, developers, and innovators shaping
              the future of tech at Lagos State University.
            </p>

            <div className={styles.heroActions}>
              <a href="/register" className="btn-primary">
                Register for Bootcamp
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a href="#tracks" className="btn-outline">
                Explore Tracks
              </a>
            </div>

            {/* Social proof strip */}
            <div className={styles.heroSocialProof}>
              <div className={styles.avatarStack} aria-hidden="true">
                {['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#8B4EFF'].map((c, i) => (
                  <span key={i} className={styles.avatar} style={{ background: c, zIndex: 5 - i }} />
                ))}
              </div>
              <p>
                <strong>500+ members</strong> already building the future
              </p>
            </div>
          </div>

          {/* Right visual content */}
          <div className={styles.heroVisual}>
            <div className={styles.photoMosaic}>
              <Sparkle size={30} className={`${styles.sparkle} ${styles.sparkleTop}`} />
              <Sparkle size={22} className={`${styles.sparkle} ${styles.sparkleBottom}`} />

              {[0, 1, 2, 3].map((i) => (
                <figure key={i} className={`${styles.tile} ${styles[`tile${i + 1}`]}`}>
                  <div className={styles.tileFrame}>
                    <Image
                      src={heroImages[i]}
                      alt={`GDGOC LASU community ${i + 1}`}
                      fill
                      sizes="(max-width: 900px) 50vw, 240px"
                      priority={i < 2}
                      className={`${styles.tileImg} ${!flipped ? styles.tileImgActive : ''}`}
                    />
                    <Image
                      src={heroImages[i + 4]}
                      alt={`GDGOC LASU community ${i + 5}`}
                      fill
                      sizes="(max-width: 900px) 50vw, 240px"
                      className={`${styles.tileImg} ${flipped ? styles.tileImgActive : ''}`}
                    />
                  </div>
                  {(i === 0 || i === 3) && (
                    <span className={styles.tileSticker}>
                      <GDGMark size={22} />
                    </span>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className={`${styles.statsSection} section-dark`}>
        <div className={`container ${styles.statsGrid}`}>
          {stats.map((stat, i) => (
            <div key={i} className={styles.statItem}>
              <div className={styles.statNumber}>
                <AnimatedCounter
                  target={stat.value}
                  suffix={stat.suffix}
                  duration={1800}
                />
              </div>
              <div className={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className={styles.marqueeSection}>
        <Marquee items={marqueeItems} />
      </div>


      {/* ── CAMPUSES ── */}
      <section id="campuses" className={styles.campusSection}>
        <div className={styles.campusDots} aria-hidden="true" />
        <div className="container">
          <ScrollReveal>
            <div className={styles.campusHeader}>
              <p className={`${styles.sectionEyebrow} ${styles.eyebrowDark}`}>Where we are</p>
              <h2 className={`${styles.sectionTitle} ${styles.titleDark} heading-font`}>
                One chapter.<br />Three campuses.
              </h2>
              <Squiggle className={styles.campusSquiggle} />
              <p className={styles.campusIntro}>
                GDG on Campus LASU runs across Ojo, Epe and Ikeja. Whichever one you&apos;re at,
                you&apos;re in the same community — same tracks, same mentors, one WhatsApp group
                away from the rest.
              </p>
            </div>
          </ScrollReveal>

          <div className={styles.campusRow}>
            <div className={styles.routeLine} aria-hidden="true" />

            {campuses.map((campus, i) => {
              const lead = teamMembers.find((m) => m.name === campus.leadName);
              return (
                <ScrollReveal key={campus.id} delay={i * 90}>
                  <article
                    className={styles.campusCard}
                    style={
                      {
                        '--campus-color': campus.color,
                        '--campus-tint': campus.tint,
                      } as CSSProperties
                    }
                  >
                    <span className={styles.campusPin}>
                      <span>{String(i + 1).padStart(2, '0')}</span>
                    </span>

                    <p className={styles.campusStatus}>{campus.status}</p>
                    <h3 className={styles.campusName}>{campus.name}</h3>
                    <p className={styles.campusDesc}>{campus.description}</p>

                    <ul className={styles.campusHighlights}>
                      {campus.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>

                    {lead && (
                      <div className={styles.campusLead}>
                        <div className={styles.campusLeadPhoto}>
                          {lead.image ? (
                            <Image
                              src={lead.image}
                              alt={lead.name}
                              fill
                              sizes="56px"
                              className={styles.campusLeadImg}
                            />
                          ) : (
                            <span className={styles.campusLeadInitials}>
                              {lead.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className={styles.campusLeadLabel}>Your lead here</p>
                          <p className={styles.campusLeadName}>{lead.name}</p>
                        </div>
                      </div>
                    )}
                  </article>
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal>
            <p className={styles.campusFootnote}>
              <Sparkle className={styles.campusSparkle} />
              Not sure which one you belong to? Join the community page and tell us your
              campus — we&apos;ll point you at the right group.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ── WHY JOIN ── */}
      <section id="why-join" className={`${styles.whySection} section-dark`}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>Why GDGOC LASU?</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                Because tech is better<br />when we build it together
              </h2>
            </div>
          </ScrollReveal>

          <div className={styles.benefitsGrid}>
            {benefits.map((b, i) => (
              <ScrollReveal key={i} delay={i * 100}>
                <div
                  className={styles.benefitCard}
                  style={{ '--card-accent': b.color } as React.CSSProperties}
                >
                  <div className={styles.benefitIcon}>{b.icon}</div>
                  <h3 className={styles.benefitTitle}>{b.title}</h3>
                  <p className={styles.benefitDesc}>{b.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>


      {/* ── TRACKS TEASER ── */}
      <section id="tracks" className={`${styles.tracksSection} section-cream`}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.teaserHeader}>
              <div>
                <p className={`${styles.sectionEyebrow} ${styles.eyebrowDark}`}>Learning Pathways</p>
                <h2 className={`${styles.sectionTitle} ${styles.titleDark} heading-font`}>
                  Four tracks. Pick your direction.
                </h2>
              </div>
              <Link href="/tracks" className="btn-outline">
                View all learning paths
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </ScrollReveal>

          <div className={styles.teaserGrid}>
            {tracks.map((track, i) => (
              <ScrollReveal key={track.id} delay={i * 70}>
                <Link
                  href="/tracks"
                  className={styles.teaserCard}
                  style={{ '--track-bg': track.bgColor } as CSSProperties}
                >
                  <div className={styles.teaserIcon}>{track.icon}</div>
                  <div className={styles.teaserBody}>
                    <h3 className={styles.teaserTitle}>{track.shortTitle}</h3>
                    <p className={styles.teaserText}>{track.description}</p>
                    <span className={styles.teaserMeta}>
                      {track.specialists.length} specialist areas
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── EVENTS TEASER ── */}
      <section id="events" className={`${styles.eventsSection} section-dark`}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.teaserHeader}>
              <div>
                <p className={styles.sectionEyebrow}>What&apos;s happening</p>
                <h2 className={`${styles.sectionTitle} heading-font`}>
                  Come build something with us
                </h2>
              </div>
              <Link href="/events" className="btn-primary-cream">
                See all events
              </Link>
            </div>
          </ScrollReveal>

          <div className={styles.eventTeaserGrid}>
            {events.map((event, i) => (
              <ScrollReveal key={event.id} delay={i * 80}>
                <article
                  className={styles.eventTeaserCard}
                  style={{ '--event-color': event.color } as CSSProperties}
                >
                  <p className={styles.eventTeaserLabel}>{event.label}</p>
                  <h3 className={styles.eventTeaserTitle}>{event.title}</h3>
                  <p className={styles.eventTeaserText}>{event.summary}</p>
                  <div className={styles.eventTeaserMeta}>
                    <span>{event.duration}</span>
                    <span>{event.format}</span>
                    <span>{event.venue}</span>
                  </div>
                  <Link href={event.cta.href} className="btn-primary-cream">
                    {event.cta.label}
                  </Link>
                </article>
              </ScrollReveal>
            ))}

            <ScrollReveal delay={160}>
              <div className={styles.eventTeaserAside}>
                <Sparkle size={26} className={styles.asideSparkle} />
                <h3 className={styles.eventTeaserTitle}>More than the bootcamp</h3>
                <p className={styles.eventTeaserText}>
                  Workshops, study jams, speaker sessions and hackathons run across the Ojo and
                  Epe campuses through the year.
                </p>
                <Link href="/events" className={styles.textLink}>
                  Browse the formats →
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── TEAM PREVIEW ── */}
      <section className={styles.teamPreviewSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.teaserHeader}>
              <div>
                <p className={`${styles.sectionEyebrow} ${styles.eyebrowDark}`}>The people</p>
                <h2 className={`${styles.sectionTitle} ${styles.titleDark} heading-font`}>
                  Run by students, for students
                </h2>
              </div>
              <Link href="/team" className="btn-outline">
                Meet the full team
              </Link>
            </div>
          </ScrollReveal>

          <div className={styles.leadGrid}>
            {teamPending &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={styles.leadCard} aria-hidden="true">
                  <div className={`${styles.leadPhoto} ${styles.leadSkeleton}`} />
                </div>
              ))}

            {leads.map((member, i) => (
              <ScrollReveal key={member.id} delay={i * 70}>
                <figure className={styles.leadCard}>
                  <div className={styles.leadPhoto}>
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        sizes="(max-width: 900px) 50vw, 25vw"
                        className={styles.leadImg}
                      />
                    ) : (
                      <span className={styles.leadInitials}>
                        {member.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </span>
                    )}
                  </div>
                  <figcaption>
                    <p className={styles.leadName}>{member.name}</p>
                    <p className={styles.leadRole}>{member.role}</p>
                  </figcaption>
                </figure>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className={`${styles.faqSection} section-dark`}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>Questions</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>Before you join</h2>
            </div>
          </ScrollReveal>

          <div className={styles.faqList}>
            {faqs.map((faq, i) => (
              <ScrollReveal key={faq.q} delay={i * 60}>
                <details className={styles.faqItem}>
                  <summary className={styles.faqQuestion}>
                    {faq.q}
                    <span className={styles.faqIcon} aria-hidden="true" />
                  </summary>
                  <p className={styles.faqAnswer}>{faq.a}</p>
                </details>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section id="join" className={`${styles.ctaSection} section-cream`}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.ctaCard}>
              {/* Decorative elements */}
              <div className={styles.ctaDecorLeft} aria-hidden="true" />
              <div className={styles.ctaDecorRight} aria-hidden="true" />

              <div className={styles.ctaContent}>
                <h2 className={`${styles.ctaTitle} heading-font`}>
                  Are you ready to start<br />your journey?
                </h2>
                <p className={styles.ctaDesc}>
                  Join hundreds of students learning, building, and growing with GDGOC LASU.
                </p>
                <a
                  href="https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Join The Community
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <p className={styles.ctaNote}>
                  Be sure to join our official Google Developer Groups platform page for event updates and member perks ✦
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

    </main>
  );
}
