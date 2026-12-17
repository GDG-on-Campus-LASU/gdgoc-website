export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 210 22" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 13C14 3 25 3 36 13s22 10 33 0 22-10 33 0 22 10 33 0 22-10 33 0 22 10 33 0"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sparkle({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 2v36M2 20h36M7 7l26 26M33 7L7 33"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   Poster stickers
   ────────────────────────────────────────────────────────────
   Hand-drawn marks used across the landing page: each one is a
   single stroked path on a square (or wide) viewBox, inheriting
   `currentColor` so a card can recolour it by setting `color`.
   They carry no fill, so they read on any pastel plate.
   ──────────────────────────────────────────────────────────── */

type StickerProps = { className?: string };

/** A long horizontal arrow with a hand-drawn head. Points the eye sideways. */
export function LongArrow({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 130 42" fill="none" className={className} aria-hidden="true">
      <path
        d="M1 21h126m0 0c-15-3-23-9-26-19m26 19c-15 3-23 9-26 19"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

/** A row of four linked arches — the chapter's underline motif. */
export function Arches({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 130 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M1 3c0 27 32 27 32 0 0 27 32 27 32 0 0 27 32 27 32 0 0 27 32 27 32 0"
        stroke="currentColor"
        strokeWidth="2.3"
      />
    </svg>
  );
}

/** Eight-point asterisk. The general-purpose "something happened here" mark. */
export function Asterisk({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 3v58M3 32h58M11 11l42 42m0-42L11 53"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Globe with meridians — community, reach, the wider GDG network. */
export function Globe({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 4a28 28 0 1 0 0 56 28 28 0 0 0 0-56Zm0 0c-18 0-18 56 0 56s18-56 0-56ZM6 23h52M6 41h52"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Angle brackets with a slash — code, software, shipping. */
export function CodeMark({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M21 14 4 32l17 18m22-36 17 18-17 18M39 7 25 57"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A handset — mobile development. */
export function PhoneMark({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M23 5h18a6 6 0 0 1 6 6v42a6 6 0 0 1-6 6H23a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6Zm6 8h6m-5 38h4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A cloud — infrastructure, deployment, staying online. */
export function CloudMark({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 50a12 12 0 1 1 0-24 15 15 0 0 1 29-2h2a13 13 0 1 1 0 26Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A browser window with content lines — interfaces, design, the web. */
export function WindowMark({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 9h48v46H8Zm0 13h48M20 36h24m-24 9h13"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Two figures — people, teams, meeting other builders. */
export function PeopleMark({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 14a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-18 40v-4a18 18 0 0 1 36 0v4Zm38-39a8 8 0 0 1 0 16m2 8a14 14 0 0 1 12 13v2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
