import Link from "next/link";
import type { CSSProperties } from "react";
import { GridLight } from "./GridLight";
import { chapter } from "./Masthead";

export function FooterLinks() {
  return (
    <nav className="footer-bottom" aria-label="Footer navigation">
      <Link href="/about">About</Link>
      <Link href="/community">Community</Link>
      <Link href="/tracks">Tracks</Link>
      <Link href="/events">Events</Link>
      <Link href="/teams">Teams</Link>
      <Link href="/blog">Blog</Link>
      <Link href="/gallery">Gallery</Link>
      <Link href="/register">Bootcamp</Link>
      <Link href="/dp">DP maker</Link>
      <Link href="/contact">Contact</Link>
      <Link href="/code-of-conduct">Code of conduct</Link>
      <a href={chapter}>Join us</a>
    </nav>
  );
}

const sites = ["lasutechx.gdgoclasu.com", "bootcamp.gdgoclasu.com", "lms.gdgoclasu.com"];

export function FooterSites() {
  return (
    <ul className="footer-sites" aria-label="More GDGOC LASU sites">
      {sites.map((site) => <li key={site}><a href={`https://${site}/`}>{site}</a></li>)}
    </ul>
  );
}

/** One element per letter, so they can arrive one at a time and react to the pointer. */
export function FooterWord() {
  return <div className="footer-word" aria-hidden="true">
    {Array.from("GDGOC LASU", (letter, i) => <i key={i} style={{ "--i": i } as CSSProperties}>{letter}</i>)}
  </div>;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <GridLight />
      <FooterLinks />
      <FooterWord />
      <FooterSites />
      <p className="footer-caption">Google Developer Groups on Campus, Lagos State University</p>
    </footer>
  );
}
