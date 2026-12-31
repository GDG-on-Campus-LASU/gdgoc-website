import Link from "next/link";
import { MobileMenu } from "./MobileMenu";

export const chapter = "https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/";

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 88" fill="none" stroke="#1e1e1e" strokeWidth="3" aria-hidden="true">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path fill="#ea4335" d="M8 32 46 6a15 15 0 0 1 17 25L25 57Z" />
        <path fill="#4285f4" d="M25 31 64 58a15 15 0 0 1-17 25L8 56a15 15 0 0 1 17-25Z" />
        <path fill="#f9ab00" d="m152 55-39 28a15 15 0 0 1-17-25l39-27Z" />
        <path fill="#34a853" d="m113 6 39 27a15 15 0 0 1-17 25L96 31a15 15 0 0 1 17-25Z" />
      </g>
    </svg>
  );
}

type PublicPage = "home" | "about" | "community" | "tracks" | "teams" | "events" | "blog" | "gallery";

function NavigationLinks({ page }: { page?: PublicPage }) {
  return (
    <>
      <Link href={page === "home" ? "#home" : "/"} aria-current={page === "home" ? "page" : undefined}>Home</Link>
      <Link href="/about" aria-current={page === "about" ? "page" : undefined}>About</Link>
      <Link href="/community" aria-current={page === "community" ? "page" : undefined}>Community</Link>
      <Link href="/tracks" aria-current={page === "tracks" ? "page" : undefined}>Tracks</Link>
      <Link href="/teams" aria-current={page === "teams" ? "page" : undefined}>Teams</Link>
      <Link href="/events" aria-current={page === "events" ? "page" : undefined}>Events</Link>
      <Link href="/blog" aria-current={page === "blog" ? "page" : undefined}>Blog</Link>
      <Link href="/gallery" aria-current={page === "gallery" ? "page" : undefined}>Gallery</Link>
    </>
  );
}

export function Masthead({ page }: { page?: PublicPage }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="masthead" id={page === "home" ? "home" : undefined}>
        <nav className="nav" aria-label="Main navigation">
          <Link className="brand" href={page === "home" ? "#home" : "/"}><Mark /><span>GDGOC LASU<small>Google Developer Groups on Campus</small></span></Link>
          <div className="nav-links desktop-links"><NavigationLinks page={page} /></div>
          <a className="nav-join" href={chapter}>Join us</a>
          <MobileMenu><NavigationLinks page={page} /></MobileMenu>
        </nav>
      </header>
    </>
  );
}
