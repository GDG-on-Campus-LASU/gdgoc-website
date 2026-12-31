'use client';

/**
 * The landing page body.
 *
 * Laid out as a paper poster: flat pastel sections stacked top to
 * bottom, 2px ink outlines everywhere, photos pinned on as tilted
 * plates. All of the styling lives in ./page.module.css — this file
 * only decides what goes in which plate.
 *
 * It stays a client component for two reasons: the track rail scrolls
 * via a ref, and the committee list comes from react-query. Everything
 * else renders fine on the server, and app/page.tsx prefetches the
 * committee so the lead names are in the HTML.
 */

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import GDGMark from './components/GDGMark';
import {
  Arches,
  Asterisk,
  CloudMark,
  CodeMark,
  Globe,
  LongArrow,
  PeopleMark,
  WindowMark,
} from './components/Doodles';
import { tracks } from './data/tracks';
import { campuses } from './data/campuses';
import { GDG_COMMUNITY_URL } from './data/contact';
import { useEvents, useTeamMembers } from './lib/api/hooks';
import type { GdgEvent } from './lib/api/types';
import styles from './page.module.css';

/* ────────────────────────────────────────────────
   Content
   ──────────────────────────────────────────────── */

/** The four things the chapter actually does, in the order we say them. */
const activities = [
  {
    title: 'Learn',
    desc: 'Get hands-on with new tools and learn alongside other students.',
    art: <Arches />,
  },
  {
    title: 'Build',
    desc: 'Find teammates, turn ideas into demos and learn by shipping.',
    art: <CodeMark />,
  },
  {
    title: 'Share',
    desc: 'Show what you made and talk through what you learned along the way.',
    art: <LongArrow />,
  },
  {
    title: 'Connect',
    desc: 'Meet other builders on campus and find people to build with.',
    art: <PeopleMark />,
  },
];

/* Three photos for the hero collage. Swap the filenames to change the
   pictures — they are the only place the hero touches /public. */
const collage = [
  { src: '/HeroBg.jpg', alt: 'GDGOC LASU members at a chapter session' },
  { src: '/HeroBg2.jpg', alt: 'Students at a GDGOC LASU workshop' },
  { src: '/HeroBg4.jpg', alt: 'The crowd at a GDGOC LASU event' },
];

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

/** Rotating sticker set for the track rail, one per card. */
const trackArt = [<CodeMark key="code" />, <CloudMark key="cloud" />, <Globe key="globe" />, <WindowMark key="window" />];

/** Big word printed on each event poster, keyed to the event id. */
const eventPosterWord: Record<string, string> = {
  'bootcamp-2026': 'BOOT\nCAMP',
  'builders-jam-2026': 'BUILD\nDAY',
  'builders-jam-preflight': 'PRE\nFLIGHT',
};

/**
 * Splits an event's `startDate` into the day/month pair printed in the
 * poster's corner tag. Rolling programmes have no single date, so they
 * get a "SOON" tag instead of a fabricated one.
 */
function posterDate(startDate?: string) {
  if (!startDate) return null;
  const date = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleString('en-GB', { month: 'short' }),
  };
}

const BOOTCAMP_EVENT_ID = 'bootcamp-2026';
const MAX_HOME_EVENTS = 3;

function selectHomeEvents(events: GdgEvent[], today: string): GdgEvent[] {
  const startOf = (event: GdgEvent) => event.startDate ?? '';
  const isPast = (event: GdgEvent) => (event.endDate ?? startOf(event)) < today;

  const dated = events
    .filter((event) => event.startDate)
    .sort((a, b) => startOf(a).localeCompare(startOf(b)));
  const upcoming = dated.filter((event) => !isPast(event));
  const undated = events.filter((event) => !event.startDate);
  const mostRecentPast = dated.filter(isPast).reverse();

  return [...upcoming, ...undated, ...mostRecentPast].slice(0, MAX_HOME_EVENTS);
}

/* ════════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════════ */
export default function HomeContent({ today }: { today: string }) {
  const railRef = useRef<HTMLUListElement>(null);

  /**
   * The committee, live from the content API. app/page.tsx prefetches
   * this on the server and hands over the cache, so it resolves during
   * the server render too and the browser needs no request of its own.
   */
  const { data: teamMembers = [], isPending: teamPending } = useTeamMembers();
  const leads = teamMembers.filter((m) => m.category === 'leads').slice(0, 4);

  /** Scrolls the rail by one card plus its gap. */
  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector('li');
    const step = card ? card.getBoundingClientRect().width + 24 : rail.clientWidth * 0.8;
    rail.scrollBy({ left: step * direction, behavior: 'smooth' });
  };

  const { data: events = [], isPending: eventsPending, isError: eventsFailed } = useEvents();
  const homeEvents = selectHomeEvents(events, today);
  const bootcamp = events.find((event) => event.id === BOOTCAMP_EVENT_ID);

  /**
   * Finds the lead for a campus by the name pinned in `campuses.ts`.
   *
   * Matched word by word rather than as an exact string, so a middle name
   * the API carries and the pin does not still resolves. Deliberately no
   * fallback to guessing from the role: roles like "Co-Lead Ojo" name a
   * campus without being that campus's lead, and the chapter's own lead
   * carries no campus in her title at all, so guessing filled the Ojo card
   * with the wrong person. A pin that no longer matches anyone renders the
   * card without a lead row — missing beats wrong.
   */
  const findCampusLead = (campus: (typeof campuses)[number]) => {
    const wanted = campus.leadName.toLowerCase().split(/\s+/).filter(Boolean);
    return teamMembers.find((m) => {
      const has = m.name.toLowerCase().split(/\s+/);
      return wanted.every((w) => has.includes(w));
    });
  };

  return (
    <main className={styles.main} id="main">

      {/* ══ HERO ══ */}
      <section id="home" className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <GDGMark size={172} className={styles.heroMark} />

            <div className={styles.greeting} aria-hidden="true">
              <span>
                <i>H</i><i>e</i><i>l</i><i>l</i><i>o</i>
              </span>
              <LongArrow className={styles.longArrow} />
            </div>

            <h1 id="hero-title" className={styles.heroTitle}>
              <span className={styles.heroFirst}>
                <Arches className={styles.arches} /> Learn, build
              </span>{' '}
              and ship together.
            </h1>

            <p className={styles.heroText}>
              GDGOC LASU is where students at Lagos State University learn new
              tech, build real projects and share what they know.
            </p>

            <div className={styles.heroActions}>
              <a href="/register" className="poster-button">
                Register for Bootcamp
              </a>
              <span className={styles.dots} aria-hidden="true">
                <i /><i /><i />
              </span>
            </div>
          </div>

          {/* Three tilted photo plates, pinned at the corners. */}
          <div className={styles.collage}>
            {collage.map((photo, i) => {
              const plateClass = [styles.plateA, styles.plateB, styles.plateC][i];
              return (
                <div key={photo.src} className={`${styles.plate} ${plateClass}`}>
                  <div className={styles.plateArt}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 680px) 45vw, (max-width: 1600px) 23vw, 350px"
                      priority={i === 0}
                      className={styles.plateImg}
                    />
                  </div>
                  <span className={styles.plateMark} aria-hidden="true">
                    <GDGMark size={60} />
                  </span>
                  <span className={styles.plateCorner} aria-hidden="true">
                    {i === 1 ? '//' : i === 0 ? <Asterisk /> : <Globe />}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══ CAMPUS STRIP ══ */}
      <div className={styles.campusStrip}>
        <Asterisk />
        <ul className={styles.campusStripList}>
          {campuses.map((campus) => (
            <li key={campus.id}>{campus.name} campus</li>
          ))}
        </ul>
        <Asterisk />
      </div>

      {/* ══ WHAT WE DO ══ */}
      <section id="community" className={`${styles.section} ${styles.activities}`} aria-labelledby="community-title">
        <div className={styles.inner}>
          <div className={styles.communityHeading}>
            <h2 id="community-title" className={styles.heading}>
              Learn it. Build it.<br /> Share it.
            </h2>
            <div className={styles.communityLead}>
              <p className={styles.intro}>
                Start where you are. Bring a question, an idea or something
                you&apos;ve been working on.
              </p>
              <Globe />
            </div>
          </div>

          <div className={styles.activityGrid}>
            {activities.map((activity) => (
              <article key={activity.title} className={styles.activityCard}>
                <div className={styles.activityCorner} aria-hidden="true">
                  {activity.art}
                </div>
                <h3>{activity.title}</h3>
                <p>{activity.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TRACKS ══ */}
      <section id="tracks" className={`${styles.section} ${styles.tracks}`} aria-labelledby="tracks-title">
        <div className={`${styles.inner} ${styles.tracksHeading}`}>
          <h2 id="tracks-title" className={styles.heading}>
            Pick a track.<br /> Find your people.
          </h2>
          <p className={styles.intro}>
            Not sure where to start? Browse the four learning paths, then pick
            the one that sounds most like the work you want to be doing.
          </p>
        </div>

        <div className={styles.railFrame}>
          <ul className={styles.rail} id="topics" ref={railRef} aria-label="Learning tracks">
            {tracks.map((track, i) => (
              <li key={track.id} className={styles.trackCard}>
                <Link href="/tracks">
                  <div className={styles.trackArt} aria-hidden="true">
                    {trackArt[i % trackArt.length]}
                  </div>
                  <h3>{track.shortTitle}</h3>
                  <p>{track.description}</p>
                  <span className={styles.trackMeta}>
                    {track.specialists.length} specialist areas
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${styles.inner} ${styles.railControls}`}>
          <div className={styles.railArrows}>
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Previous track"
              aria-controls="topics"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Next track"
              aria-controls="topics"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <Link href="/tracks" className="poster-button">
            View all learning paths
          </Link>
        </div>
      </section>

      {/* ══ CAMPUSES ══ */}
      <section id="campuses" className={`${styles.section} ${styles.campuses}`} aria-labelledby="campuses-title">
        <div className={styles.inner}>
          <div className={styles.sectionHeading}>
            <h2 id="campuses-title" className={styles.heading}>
              One chapter.<br /> Three campuses.
            </h2>
            <Asterisk className={styles.headingSticker} />
          </div>

          <div className={styles.campusGrid}>
            {campuses.map((campus, i) => {
              const lead = findCampusLead(campus);
              return (
                <article key={campus.id} className={styles.campusCard}>
                  <span className={styles.campusPin} aria-hidden="true">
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
                            sizes="54px"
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
              );
            })}
          </div>

          <p className={styles.campusFootnote}>
            <Asterisk />
            Not sure which one you belong to? Join the community page and tell us
            your campus — we&apos;ll point you at the right group.
          </p>
        </div>
      </section>

      {/* ══ EVENTS ══ */}
      <section id="events" className={`${styles.section} ${styles.events}`} aria-labelledby="events-title">
        <div className={styles.inner}>
          <div className={styles.sectionHeading}>
            <h2 id="events-title" className={styles.heading}>Come to the next one.</h2>
            <Asterisk className={styles.headingSticker} />
          </div>

          {homeEvents.length === 0 && (
            <p className={styles.eventNotice}>
              {eventsPending
                ? 'Loading events…'
                : eventsFailed
                  ? 'We could not load the events just now. Please try again shortly.'
                  : 'No events are listed right now. Check back soon.'}
            </p>
          )}

          <ul className={styles.eventList}>
            {homeEvents.map((event) => {
              const date = posterDate(event.startDate);
              return (
                <li key={event.id}>
                  <Link href={event.cta.href} className={styles.eventCard}>
                    <div className={styles.eventPoster}>
                      <span className={styles.eventDate}>
                        {date ? (
                          <>
                            <strong>{date.day}</strong>
                            {date.month}
                          </>
                        ) : (
                          <strong>Soon</strong>
                        )}
                      </span>
                      <Asterisk className={styles.eventSticker} />
                      <span className={styles.eventPosterLabel}>
                        {(eventPosterWord[event.id] ?? event.label).split('\n').map((line) => (
                          <span key={line} style={{ display: 'block' }}>{line}</span>
                        ))}
                      </span>
                    </div>
                    <div className={styles.eventBody}>
                      <h3>{event.title}</h3>
                      <p>{event.date}</p>
                      <div className={styles.eventMeta}>
                        <span>{event.duration}</span>
                        <span>{event.format}</span>
                        <span>{event.venue}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className={styles.calendarAction}>
            <LongArrow className={styles.longArrow} />
            <Link href="/events" className="poster-button poster-button-sun">
              View all events
            </Link>
            <a
              href={GDG_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              Official GDG calendar
            </a>
          </div>
        </div>
      </section>

      {/* ══ FEATURED — the bootcamp ══ */}
      {bootcamp && (
        <section id="featured" className={`${styles.section} ${styles.featured}`} aria-labelledby="featured-title">
          <div className={styles.inner}>
            <div className={styles.sectionHeading}>
              <h2 id="featured-title" className={styles.heading}>
                Built at LASU.<br /> Shared with others.
              </h2>
              <Globe className={styles.headingSticker} />
            </div>

            <article className={styles.featureCard}>
              <div className={styles.featureArt} aria-hidden="true">
                <div className={styles.featurePlate}>
                  <GDGMark size={59} />
                  <span className={styles.featurePlateTitle}>
                    CAREER
                    <br />
                    <span className={styles.featurePeriod}>BOOT&shy;CAMP</span>
                  </span>
                  <Asterisk className={styles.plateSticker} />
                </div>
              </div>

              <div className={styles.featureCopy}>
                <h3>{bootcamp.title}</h3>
                <p>{bootcamp.summary}</p>
                <ul>
                  <li>{bootcamp.duration}</li>
                  <li>{bootcamp.format}</li>
                  <li>{bootcamp.venue}</li>
                  <li>{bootcamp.seats}</li>
                </ul>
                <Link href={bootcamp.cta.href} className="poster-button">
                  {bootcamp.cta.label}
                </Link>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* ══ TEAM ══ */}
      <section className={`${styles.section} ${styles.team}`} aria-labelledby="team-title">
        <div className={styles.inner}>
          <div className={styles.sectionHeading}>
            <h2 id="team-title" className={styles.heading}>
              Run by students,<br /> for students.
            </h2>
            <PeopleMark className={styles.headingSticker} />
          </div>

          <div className={styles.leadGrid}>
            {teamPending &&
              Array.from({ length: 4 }).map((_, i) => (
                <figure key={i} className={styles.leadCard} aria-hidden="true">
                  <div className={`${styles.leadPhoto} ${styles.leadSkeleton}`} />
                </figure>
              ))}

            {leads.map((member) => (
              <figure key={member.id} className={styles.leadCard}>
                <div className={styles.leadPhoto}>
                  {member.image ? (
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      sizes="(max-width: 680px) 90vw, (max-width: 920px) 45vw, 23vw"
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
            ))}
          </div>

          <p className={styles.campusFootnote}>
            <LongArrow />
            <Link href="/team" className={styles.textLink}>Meet the full team</Link>
          </p>
        </div>
      </section>

      {/* ══ FAQ ══ */}
      <section id="faq" className={`${styles.section} ${styles.faq}`} aria-labelledby="faq-title">
        <div className={styles.inner}>
          <div className={styles.sectionHeading}>
            <h2 id="faq-title" className={styles.heading}>Before you join.</h2>
            <CodeMark className={styles.headingSticker} />
          </div>

          <div className={styles.faqList}>
            {faqs.map((faq) => (
              <details key={faq.q} className={styles.faqItem}>
                <summary className={styles.faqQuestion}>
                  {faq.q}
                  <span className={styles.faqIcon} aria-hidden="true" />
                </summary>
                <p className={styles.faqAnswer}>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
