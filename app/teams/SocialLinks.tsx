import styles from "./teams.module.css";

const platforms = {
  x: "X",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  github: "GitHub",
  website: "personal website",
} as const;
type SocialPlatform = keyof typeof platforms;

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const icons = {
    x: <path d="M4 3h4.8L20 21h-4.8L4 3Zm16 0L4 21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />,
    instagram: <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".9" fill="currentColor" stroke="none" /></g>,
    linkedin: <path fill="currentColor" d="M5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.4 10h3.2v10H3.4V10Zm6 0h3v1.4c.5-.9 1.5-1.6 3.1-1.6 3.1 0 4.2 1.7 4.2 4.5V20h-3.2v-5.3c0-1.3-.3-2.3-1.7-2.3-1.5 0-2.2 1.1-2.2 2.5V20H9.4V10Z" />,
    github: <path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.21.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.64-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.57 9.57 0 0 1 5.01 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />,
    website: <g fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" /></g>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{icons[platform]}</svg>;
}

export function SocialLinks({ name, socials }: { name: string; socials?: Partial<Record<SocialPlatform, string>> }) {
  return (
    <ul className={styles.socials} aria-label={`Social profiles for ${name}`}>
      {(Object.keys(platforms) as SocialPlatform[]).map((platform) => {
        const href = socials?.[platform];
        const label = platforms[platform];
        // Admins cannot add a website, so it only appears where the built-in roster has one.
        if (platform === "website" && !href) return null;
        return (
          <li key={platform}>
            {href ? (
              <a href={href} aria-label={`${name} on ${label}`} title={label}><SocialIcon platform={platform} /></a>
            ) : (
              <span role="img" aria-label={`${label} not listed`} title={`${label} not listed`}><SocialIcon platform={platform} /></span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
