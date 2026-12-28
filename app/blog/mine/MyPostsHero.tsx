import Link from 'next/link';
import GDGMark from '../../components/GDGMark';
import { Sparkle } from '../../components/Doodles';
import { STATUS_INFO, STATUS_ORDER } from './statuses';
import styles from './MyPostsHero.module.css';

export default function MyPostsHero() {
  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            My posts
          </p>

          <h1 className={styles.title}>
            Where your writing{' '}
            <span className={styles.marked}>
              stands
              <Sparkle className={styles.sparkle} size={40} />
            </span>
            .
          </h1>

          <p className={styles.subtitle}>
            Your drafts, posts waiting for a lead, and anything sent back with notes, all in one
            place.
          </p>

          <div className={styles.actions}>
            <Link href="/blog/write" className="btn-primary">
              Write a new post
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 3V13M3 8H13"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </Link>
            <Link href="/blog" className="btn-outline">
              Read the blog
            </Link>
          </div>
        </div>

        <aside className={styles.legend} aria-labelledby="status-legend-title">
          <h2 id="status-legend-title" className={styles.legendTitle}>
            What each status means
          </h2>
          <dl className={styles.legendList}>
            {STATUS_ORDER.map((status) => (
              <div key={status} className={styles.legendRow}>
                <dt>
                  <span className={styles.pill} data-status={status}>
                    {STATUS_INFO[status].label}
                  </span>
                </dt>
                <dd>{STATUS_INFO[status].hint}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </header>
  );
}
