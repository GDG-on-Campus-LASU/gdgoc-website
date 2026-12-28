import Link from 'next/link';
import GDGMark from '../components/GDGMark';
import { Sparkle } from '../components/Doodles';
import styles from './BlogHero.module.css';

const STAGES = [
  { label: 'Draft', tone: styles.stageDraft },
  { label: 'In review', tone: styles.stageReview },
  { label: 'Published', tone: styles.stagePublished },
];

export default function BlogHero() {
  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            Blog &amp; resources
          </p>

          <h1 className={styles.title}>
            What we&apos;re learning,{' '}
            <span className={styles.marked}>
              written down
              <Sparkle className={styles.sparkle} size={40} />
            </span>
            .
          </h1>

          <p className={styles.subtitle}>
            Session write-ups, tutorials and announcements, so what we learn in a workshop
            outlives the room it was taught in. Anyone in the community can write one.
          </p>

          <div className={styles.actions}>
            <Link href="/blog/write" className="btn-primary">
              Write for us
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8H13M13 8L9 4M13 8L9 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link href="/blog/mine" className="btn-outline">
              My posts
            </Link>
          </div>
        </div>

        <div className={styles.desk} aria-hidden="true">
          <div className={styles.paperBack} />
          <div className={styles.paper}>
            <p className={styles.paperKicker}>New post</p>
            <p className={styles.paperTitle}>How I shipped my first Firebase app</p>
            <span className={styles.line} />
            <span className={styles.line} />
            <span className={`${styles.line} ${styles.lineShort}`} />
            <p className={styles.tags}>
              <span>#firebase</span>
              <span>#beginners</span>
            </p>
            <p className={styles.stages}>
              {STAGES.map((stage, i) => (
                <span key={stage.label} className={styles.stageStep}>
                  {i > 0 && <span className={styles.arrow}>→</span>}
                  <span className={`${styles.stage} ${stage.tone}`}>{stage.label}</span>
                </span>
              ))}
            </p>
          </div>
          <span className={styles.sticker}>Reviewed by a lead</span>
        </div>
      </div>
    </header>
  );
}
