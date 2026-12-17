import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';
import GDGMark from './GDGMark';
import { Arches, Asterisk, CodeMark, Globe } from './Doodles';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}

/**
 * The masthead every interior page opens with.
 *
 * Mirrors the landing page's hero: paper plate, oversized display type,
 * arches tucked against the first word and a cluster of stickers in the
 * corner. The props are unchanged from the earlier version, so the nine
 * pages that render this needed no edits of their own.
 */
export default function PageHeader({ eyebrow, title, subtitle, children }: PageHeaderProps) {
  /* The arches share a flex line with the opening of the title so the two
     never wrap apart. Two words rather than one: several page titles start
     on an article ("A student chapter…"), and pairing the mark with a lone
     "A" reads like a dropped character. */
  const words = title.split(' ');
  const lead = words.slice(0, 2).join(' ');
  const rest = words.slice(2).join(' ');

  return (
    <header className={styles.header}>
      <div className={styles.art} aria-hidden="true">
        <div className={styles.sticker}><Asterisk /></div>
        <div className={styles.sticker}><Globe /></div>
        <div className={styles.sticker}><CodeMark /></div>
      </div>

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            {eyebrow}
          </p>

          <h1 className={styles.title}>
            <span className={styles.titleFirst}>
              <Arches className={styles.arches} />
              <span className={styles.lead}>{lead}</span>
            </span>
            {rest && ` ${rest}`}
          </h1>

          <p className={styles.subtitle}>{subtitle}</p>

          {children && <div className={styles.actions}>{children}</div>}
        </div>
      </div>
    </header>
  );
}
