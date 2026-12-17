interface GDGMarkProps {
  size?: number;
  className?: string;
}

/**
 * The Google Developer Groups chevron mark.
 *
 * Two mirrored chevrons, each built from a pair of filled quadrilaterals with
 * rounded outer corners, outlined in ink. The artwork is 160×88, so `size`
 * sets the width and the height follows at 0.55 of it — the previous
 * four-stroke version used 0.56, close enough that existing call sites keep
 * their layout.
 *
 * The ink outline is what makes it read as a sticker on a pastel plate; it is
 * hard-coded rather than `currentColor` because the four Google fills are
 * fixed too, and a half-recoloured logo looks like a bug.
 */
export default function GDGMark({ size = 32, className }: GDGMarkProps) {
  return (
    <svg
      width={size}
      height={size * 0.55}
      viewBox="0 0 160 88"
      fill="none"
      stroke="#1e1e1e"
      strokeWidth="3"
      className={className}
      aria-hidden="true"
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        <path fill="#ea4335" d="M8 32 46 6a15 15 0 0 1 17 25L25 57Z" />
        <path fill="#4285f4" d="M25 31 64 58a15 15 0 0 1-17 25L8 56a15 15 0 0 1 17-25Z" />
        <path fill="#f9ab00" d="m152 55-39 28a15 15 0 0 1-17-25l39-27Z" />
        <path fill="#34a853" d="m113 6 39 27a15 15 0 0 1-17 25L96 31a15 15 0 0 1 17-25Z" />
      </g>
    </svg>
  );
}
