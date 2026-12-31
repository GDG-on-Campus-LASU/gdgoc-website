import Link from "next/link";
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

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <FooterLinks />
      <div className="footer-word" aria-hidden="true">GDGOC LASU</div>
      <FooterSites />
      <p className="footer-caption">Google Developer Groups on Campus, Lagos State University</p>
    </footer>
  );
}
