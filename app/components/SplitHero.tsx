import type { ReactNode } from 'react';
import CountUp from './CountUp';
import GDGMark from './GDGMark';
import { Sparkle } from './Doodles';
import { Decode } from "../Decode";
import styles from './SplitHero.module.css';

export interface HeroStripItem {
  label: string;
  value: string;
}

interface SplitHeroProps {
  eyebrow: string;
  titleStart: string;
  highlight: string;
  titleEnd?: string;
  subtitle: string;
  actions?: ReactNode;
  visual: ReactNode;
  strip?: HeroStripItem[];
  stripKind?: 'stats' | 'steps';
}

export default function SplitHero({
  eyebrow,
  titleStart,
  highlight,
  titleEnd = '.',
  subtitle,
  actions,
  visual,
  strip,
  stripKind = 'stats',
}: SplitHeroProps) {
  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            <Decode>{eyebrow}</Decode>
          </p>

          <h1 className={styles.title}>
            {titleStart}{' '}
            <span className={styles.marked}>
              {highlight}
              <Sparkle className={styles.sparkle} size={40} />
            </span>
            {titleEnd}
          </h1>

          <p className={styles.subtitle}>{subtitle}</p>

          {actions && <div className={styles.actions}>{actions}</div>}
        </div>

        <div className={styles.visual}>{visual}</div>
      </div>

      {strip && strip.length > 0 && (
        <dl className={`${styles.strip} ${stripKind === 'steps' ? styles.stripSteps : ''}`}>
          {strip.map((item) => (
            <div key={item.label} className={styles.stripItem}>
              <dt>{item.label}</dt>
              <dd>{stripKind === 'stats' ? <CountUp value={item.value} /> : item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
