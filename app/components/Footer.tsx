'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import styles from './Footer.module.css';
import GDGMark from './GDGMark';
import {
  Arches,
  Asterisk,
  CloudMark,
  CodeMark,
  Globe,
  PeopleMark,
  WindowMark,
} from './Doodles';
import { GDG_COMMUNITY_URL, activeSocials } from '../data/contact';

/**
 * The closing poster.
 *
 * Sticky at the bottom of the viewport, behind the page, so the last
 * scroll peels the content away to reveal it. The sticker cluster is
 * flung in once — the drop is triggered by an IntersectionObserver
 * rather than on mount, so it is not already over by the time anyone
 * scrolls down to see it.
 */

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.259 5.631 5.905-5.631Zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
  </svg>
);

/** Icons we have artwork for, keyed by the ids in app/data/contact.ts. */
const socialIcons: Record<string, () => React.ReactElement> = {
  x: TwitterIcon,
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
};

/** Where each link in the bottom row goes. */
const footerLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/tracks', label: 'Tracks' },
  { href: '/events', label: 'Events' },
  { href: '/team', label: 'Team' },
  { href: '/blog', label: 'Blog' },
  { href: '/dp', label: 'DP generator' },
  { href: '/contact', label: 'Contact' },
];

export default function Footer() {
  const artRef = useRef<HTMLDivElement>(null);
  const [dropped, setDropped] = useState(false);

  /**
   * Fires the sticker drop once the cluster is genuinely on screen.
   *
   * Two things make this harder than an IntersectionObserver call.
   *
   * First, the footer is sticky to the bottom of the viewport, so it is
   * *geometrically* on screen from the first paint and hidden only
   * because <main> is painted over it. An observer reports it visible
   * immediately, and the drop would be over before anyone scrolled down.
   *
   * Second, a bottom-pinned footer is uncovered from its bottom edge
   * upward: the gap <main> leaves behind grows up from the foot of the
   * viewport. In content terms that means the big wordmark surfaces
   * first and this cluster — which sits at the footer's top — surfaces
   * last. So "a third of the footer is showing" is the wrong cue; it
   * fires while the stickers are still behind <main>.
   *
   * What is left is to measure the cluster directly: it drops once any
   * of it is inside the viewport and clear of <main>. That holds on
   * narrow screens too, where the footer is static rather than sticky.
   * A scrolled-to-the-end backstop covers the cases where the cluster
   * never fully clears, so the drop cannot be skipped altogether.
   */
  useEffect(() => {
    if (dropped) return;

    const main = document.querySelector('main');
    const art = artRef.current;

    // Nothing to measure against. The stickers are hidden until `.dropped`
    // lands, so bail out by dropping them on the next frame — an empty
    // corner would be worse than an animation nobody asked for.
    if (!main || !art) {
      const id = requestAnimationFrame(() => setDropped(true));
      return () => cancelAnimationFrame(id);
    }

    let frame = 0;

    const check = () => {
      frame = 0;

      const cluster = art.getBoundingClientRect();
      const mainBottom = main.getBoundingClientRect().bottom;

      // Any part of the cluster clear of <main> and inside the viewport.
      // Testing the bottom edge rather than the midpoint matters when the
      // footer outgrows the viewport: the cluster is then clipped at the
      // top, and a midpoint test would never come true.
      const uncovered =
        cluster.bottom > 0 &&
        cluster.top < window.innerHeight &&
        mainBottom <= cluster.bottom;

      // Backstop. If the cluster somehow never clears <main> — a footer
      // far taller than the viewport, an interior page with a short
      // <main> — the drop still plays once the page has nowhere left to
      // scroll, instead of silently never running.
      const doc = document.documentElement;
      const atEnd =
        window.scrollY + window.innerHeight >= doc.scrollHeight - 120;

      if (uncovered || atEnd) setDropped(true);
    };

    // Coalesce scroll bursts into one measurement per frame.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    // Covers a reload partway down the page, where no scroll event fires.
    check();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [dropped]);

  const socials = activeSocials();

  return (
    <footer className={styles.footer} id="join">
      <div className={styles.inner}>
        <div
          ref={artRef}
          className={`${styles.art} ${dropped ? styles.dropped : ''}`}
          aria-hidden="true"
        >
          <div className={styles.sticker}><Asterisk /></div>
          <div className={styles.sticker}><CodeMark /></div>
          <div className={styles.sticker}><GDGMark size={70} /></div>
          <div className={styles.sticker}>Ship it!</div>
          <div className={styles.sticker}><Globe /></div>
          <div className={styles.sticker}><CloudMark /></div>
          <div className={styles.sticker}><WindowMark /></div>
          <div className={styles.sticker}><PeopleMark /></div>
          <div className={styles.sticker}><Arches /></div>
        </div>

        <h2 className={styles.heading}>Come build with us.</h2>
        <p className={styles.intro}>
          Pick a track, come to a session and make something with other LASU
          students.
        </p>

        <div className={styles.actions}>
          <a
            className="poster-button poster-button-sun"
            href={GDG_COMMUNITY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Join our community
          </a>
          <Link className="poster-button poster-button-outline" href="/events">
            View the calendar
          </Link>
        </div>

        <nav className={styles.bottom} aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}

          {/* Only the accounts actually filled in at app/data/contact.ts. */}
          {socials.length > 0 && (
            <div className={styles.socialRow}>
              {socials.map((social) => {
                const Icon = socialIcons[social.id];
                if (!Icon) return null;
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    className={styles.socialIcon}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          )}
        </nav>

        <div className={styles.word} aria-hidden="true">GDGOC LASU</div>
        <p className={styles.caption}>
          Google Developer Groups on Campus, Lagos State University ·
          © {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
