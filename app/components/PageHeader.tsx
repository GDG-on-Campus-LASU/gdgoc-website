import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';
import GDGMark from './GDGMark';
import { Squiggle } from './Doodles';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}

export default function PageHeader({ eyebrow, title, subtitle, children }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.dotGrid} aria-hidden="true" />
      <div className="container">
        <div className={styles.inner}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            {eyebrow}
          </p>
          <h1 className={styles.title}>{title}</h1>
          <Squiggle className={styles.squiggle} />
          <p className={styles.subtitle}>{subtitle}</p>
          {children && <div className={styles.actions}>{children}</div>}
        </div>
      </div>
    </header>
  );
}
