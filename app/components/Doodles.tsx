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
