import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import SplitHero from '../components/SplitHero';
import { Ticket, TileGrid } from '../components/HeroArt';
import ScrollReveal from '../components/ScrollReveal';
import EventCalendar from '../components/EventCalendar';
import { events as fallbackEvents, eventFormats, type GdgEvent } from '../data/events';
import { fetchEvents } from '../lib/api/resources';
import { isApiConfigured } from '../lib/api/client';
import { campuses } from '../data/campuses';
import { formatDayMonth } from '../lib/dates';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Events | GDGOC LASU',
  description:
    'Workshops, study jams, speaker sessions and hackathons from Google Developer Groups on Campus, Lagos State University — plus the flagship Career Bootcamp.',
};

const galleryImages = [
  '/HeroBg.jpg',
  '/HeroBg2.jpg',
  '/HeroBg4.jpg',
  '/HeroBg6.jpg',
];

/**
 * Rebuilt every 5 minutes. Events come from the API, so one published in the
 * admin appears here without a deploy.
 */
export const revalidate = 300;

/**
 * The API is the source of truth. The bundled list is used only when the API
 * is not configured or cannot be reached, so the page never renders empty
 * because of an outage. An empty answer from a healthy API is respected.
 */
async function loadApiEvents(): Promise<GdgEvent[] | null> {
  if (!isApiConfigured()) return null;
  try {
    return await fetchEvents();
  } catch {
    return null;
  }
}

function findUpcomingEvent(list: GdgEvent[]): GdgEvent | undefined {
  const today = new Date().toISOString().slice(0, 10);
  return list
    .filter((event) => event.startDate)
    .sort((a, b) => (a.startDate ?? '').localeCompare(b.startDate ?? ''))
    .find((event) => (event.endDate ?? event.startDate ?? '') >= today);
}

function findOpenProgramme(list: GdgEvent[]): GdgEvent | undefined {
  return list.find((event) => !event.startDate);
}

export default async function EventsPage() {
  const apiEvents = await loadApiEvents();
  const events = apiEvents ?? fallbackEvents;
  const upcomingEvent = findUpcomingEvent(events);
  const featuredEvent = upcomingEvent ?? findOpenProgramme(events);

  return (
    <main className={styles.main}>
      <SplitHero
        eyebrow="What's happening"
        titleStart="Events built around"
        highlight="building"
        subtitle="We run workshops, study jams, speaker sessions and hackathons across the Ojo, Epe and Ikeja campuses. Most of them end with you having made something."
        actions={
          <>
            <Link href="/register" className="btn-primary">
              Register for Bootcamp
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/tracks" className="btn-outline">
              Explore learning paths
            </Link>
          </>
        }
        visual={
          featuredEvent ? (
            <Ticket
              kicker={upcomingEvent ? 'Next up' : 'Open now'}
              label={featuredEvent.label}
              title={featuredEvent.title}
              date={featuredEvent.date}
              place={featuredEvent.venue}
              color={featuredEvent.color}
            />
          ) : (
            <TileGrid
              tiles={eventFormats.slice(0, 4).map((format) => ({
                label: format.title,
                tint: `color-mix(in srgb, ${format.color} 24%, #fff)`,
              }))}
            />
          )
        }
        strip={[
          { label: 'Events listed', value: String(events.length) },
          { label: 'Event formats', value: String(eventFormats.length) },
          { label: 'Campuses', value: String(campuses.length) },
          {
            label: 'Next event',
            value: upcomingEvent?.startDate ? formatDayMonth(upcomingEvent.startDate) : '—',
          },
        ]}
      />

      {/* ── CALENDAR ── */}
      <section className={styles.calendarSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>The calendar</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>What&apos;s on, and when</h2>
              <p className={styles.sectionSubtitle}>
                Every event with a set date. Click a block for the details, or a date to see
                everything on that day. Rolling programmes with no fixed date are listed
                underneath.
              </p>
            </div>
          </ScrollReveal>

          <EventCalendar events={apiEvents ?? []} />
        </div>
      </section>

      {/* ── UPCOMING ── */}
      <section className={styles.upcomingSection}>
        <div className="container">
          <ScrollReveal>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>In full</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>Every programme, expanded</h2>
              <p className={styles.sectionSubtitle}>
                Registration is open for the programmes below. Follow our community page for
                everything we announce in between.
              </p>
            </div>
          </ScrollReveal>

          {events.length === 0 ? (
            <div className={styles.emptyState}>
              <h3 className="heading-font">Nothing open at the moment</h3>
              <p>Join the community page and you&apos;ll hear about the next one first.</p>
            </div>
          ) : (
            <div className={styles.eventGrid}>
              {events.map((event, i) => (
                <ScrollReveal key={event.id} delay={(i % 3) * 80} className={styles.eventCell}>
                  <article
                    id={event.id}
                    className={styles.eventCard}
                    style={{ '--event-color': event.color } as CSSProperties}
                  >
                    <header className={styles.eventTop}>
                      <p className={styles.eventLabel}>{event.label}</p>
                      <p className={styles.dateMain}>{event.date}</p>
                      {event.dateNote && <p className={styles.dateNote}>{event.dateNote}</p>}
                    </header>

                    <div className={styles.eventBody}>
                      <h3 className={styles.eventTitle}>{event.title}</h3>
                      <p className={styles.eventSummary}>{event.summary}</p>

                      <dl className={styles.metaGrid}>
                        {[
                          ['Duration', event.duration],
                          ['Format', event.format],
                          ['Venue', event.venue],
                          ['Seats', event.seats],
                        ].map(([term, value]) => (
                          <div key={term} className={styles.metaItem}>
                            <dt>{term}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>

                      {event.highlights.length > 0 && (
                        <ul className={styles.highlightList}>
                          {event.highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      )}

                      <div className={styles.eventFoot}>
                        <Link href={event.cta.href} className={`btn-primary-cream ${styles.eventCta}`}>
                          {event.cta.label}
                        </Link>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FORMATS ── */}
      <section className={`${styles.formatsSection} section-dark`}>
        <div className="container">
          <ScrollReveal>
            <div className={`${styles.sectionHeader} ${styles.sectionHeaderCenter}`}>
              <p className={styles.sectionEyebrow}>The formats</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>The kinds of events we run</h2>
              <p className={styles.sectionSubtitle}>
                Different shapes for different goals — but all of them hands-on.
              </p>
            </div>
          </ScrollReveal>

          <div className={styles.formatGrid}>
            {eventFormats.map((format, i) => (
              <ScrollReveal key={format.id} delay={i * 80}>
                <div
                  className={styles.formatCard}
                  style={{ '--format-color': format.color } as CSSProperties}
                >
                  <h3 className={styles.formatTitle}>{format.title}</h3>
                  <p className={styles.formatText}>{format.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY ── */}
      <section className={styles.gallerySection}>
        <div className="container">
          <ScrollReveal>
            <div className={`${styles.sectionHeader} ${styles.sectionHeaderCenter}`}>
              <p className={styles.sectionEyebrow}>Past moments</p>
              <h2 className={`${styles.sectionTitle} heading-font`}>From previous gatherings</h2>
            </div>
          </ScrollReveal>

          <div className={styles.galleryGrid}>
            {galleryImages.map((src, i) => (
              <ScrollReveal key={src} delay={i * 60}>
                <figure className={styles.galleryItem}>
                  <Image
                    src={src}
                    alt={`GDGOC LASU community gathering ${i + 1}`}
                    fill
                    sizes="(max-width: 900px) 50vw, 25vw"
                    className={styles.galleryImg}
                  />
                </figure>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
