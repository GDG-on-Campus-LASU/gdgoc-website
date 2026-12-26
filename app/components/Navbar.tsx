'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';
import GDGMark from './GDGMark';
import { GDG_COMMUNITY_URL } from '../data/contact';

/**
 * The site navigation: one outlined pill on an ink plate.
 *
 * It sits in normal flow rather than fixed, so the landing page's hero
 * begins immediately beneath it and nothing has to reserve space for it.
 * The mobile menu is a native <details>, which means it opens before
 * hydration and closes on Escape without any JS of ours.
 */

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/tracks', label: 'Tracks' },
  { href: '/events', label: 'Events' },
  { href: '/team', label: 'Team' },
  { href: '/blog', label: 'Blog' },
  { href: '/dp', label: 'DP Maker' },
  { href: '/join', label: 'Join' },
];

export default function Navbar() {
  const pathname = usePathname();

  /** Marks the current route, matching nested paths for everything but "/". */
  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);
  const links = navLinks.map((link) => {
    const label = link.label
    return (
      <Link
        key={link.href}
        href={link.href}
        title={label}
        onClick={(event) => {
          event.currentTarget.closest("details")?.removeAttribute("open");
        }}
        aria-current={isCurrent(link.href) ? "page" : undefined}
      >
        {link.label}
      </Link>
    );
    }
  );

  return (
    <header className={styles.masthead}>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link href="/" className={styles.brand} aria-label="GDGOC LASU — home">
          <GDGMark size={44} />
          <span>
            GDGOC LASU
            <span className={styles.brandSub}>
              Google Developer Groups on Campus
            </span>
          </span>
        </Link>

        <div className={`${styles.navLinks} ${styles.desktopLinks}`}>{links}</div>

        <a
          className={styles.joinBtn}
          href={GDG_COMMUNITY_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Join us
        </a>

        <details className={styles.mobileMenu}>
          <summary>Menu</summary>
          <div className={`${styles.navLinks} ${styles.mobileLinks}`}>{links}</div>
        </details>
      </nav>
    </header>
  );
}
