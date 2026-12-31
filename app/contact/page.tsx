import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import SplitHero from '../components/SplitHero';
import { NoteCard } from '../components/HeroArt';
import ScrollReveal from '../components/ScrollReveal';
import { campuses } from '../data/campuses';
import {
  GDG_COMMUNITY_URL,
  CONTACT_EMAIL,
  activeSocials,
  contactRoutes,
} from '../data/contact';
import { Masthead } from '../Masthead';
import { SiteFooter } from '../SiteFooter';
import { Decode } from "../Decode";
import { GridLight } from "../GridLight";
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Contact | GDGOC LASU',
  description:
    'Get in touch with Google Developer Groups on Campus, Lagos State University — community links, campus locations and who to contact about what.',
};

export default function ContactPage() {
  const links = activeSocials();

  return (
    <>
    <Masthead />
    <main id="main" className={styles.main}>
      <SplitHero
        eyebrow="Contact"
        titleStart="Come and say"
        highlight="hello"
        subtitle="The fastest way to reach us is the community platform — that is where the whole chapter already is. Tap the envelope near the top of the page to send us a message. For anything more specific, the routes below will get you to the right team."
        actions={
          <>
            <a
              href={GDG_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Go to our community page
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            {CONTACT_EMAIL && (
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn-outline">
                Email us
              </a>
            )}
          </>
        }
        visual={
          <NoteCard
            kicker="Who to ask"
            title="Send it to the right team"
            items={contactRoutes.map((route) => ({ lead: route.subject, text: route.team }))}
            marker="arrow"
            sticker="Fastest: the community page"
            backTint="var(--tint-yellow)"
          />
        }
      />

      {/* ── WHO TO TALK TO ── */}
      <section className={styles.routesSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.eyebrow}><Decode>{"Who to talk to"}</Decode></p>
              <h2 className={`${styles.sectionTitle} heading-font`}>
                Reach the right team first
              </h2>
              <p className={styles.sectionSubtitle}>
                We are volunteers, so a message that lands with the right department gets answered
                much faster than one that has to be passed around.
              </p>
            </div>
          </ScrollReveal>

          <div className={styles.routeGrid}>
            {contactRoutes.map((route, i) => (
              <ScrollReveal key={route.id} delay={i * 70}>
                <div
                  className={styles.routeCard}
                  style={{ '--route-color': route.color } as CSSProperties}
                >
                  <p className={styles.routeTeam}>{route.team}</p>
                  <h3 className={styles.routeSubject}>{route.subject}</h3>
                  <p className={styles.routeDetail}>{route.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHANNELS ── */}
      <section className={`${styles.channelsSection} section-dark`}>
        <GridLight />
        <div className="container">
          <div className={styles.channelsGrid}>
            <ScrollReveal>
              <div>
                <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}><Decode>{"Find us online"}</Decode></p>
                <h2 className={`${styles.sectionTitle} ${styles.titleLight} heading-font`}>
                  Where the chapter lives
                </h2>
                <p className={styles.channelsIntro}>
                  Our community platform page is the home base — events, membership and
                  announcements all run through it.
                </p>

                <a
                  href={GDG_COMMUNITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primaryChannel}
                >
                  <span>
                    <span className={styles.primaryChannelLabel}>GDG Community Platform</span>
                    <span className={styles.primaryChannelHint}>
                      Join the chapter, RSVP to events, or tap the envelope there to message us
                    </span>
                  </span>
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>

                {links.length > 0 && (
                  <ul className={styles.socialList}>
                    {links.map((social) => (
                      <li key={social.id}>
                        <a href={social.url} target="_blank" rel="noopener noreferrer">
                          <span className={styles.socialLabel}>{social.label}</span>
                          {social.handle && (
                            <span className={styles.socialHandle}>{social.handle}</span>
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                {CONTACT_EMAIL && (
                  <p className={styles.emailLine}>
                    Prefer email?{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                  </p>
                )}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div className={styles.campusPanel}>
                <p className={styles.campusPanelLabel}>Find us in person</p>
                <ul className={styles.campusList}>
                  {campuses.map((campus) => (
                    <li
                      key={campus.id}
                      className={styles.campusItem}
                      style={{ '--campus-color': campus.color } as CSSProperties}
                    >
                      <span className={styles.campusDot} aria-hidden="true" />
                      <div>
                        <p className={styles.campusName}>{campus.name}</p>
                        <p className={styles.campusStatus}>{campus.status}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className={styles.campusNote}>
                  Sessions move around campus depending on the venue available, so the community
                  page is always the place to check before you set off.
                </p>
                <Link href="/events" className="btn-primary-cream">
                  See what&apos;s coming up
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
