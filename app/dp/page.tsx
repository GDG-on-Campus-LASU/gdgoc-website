import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '../components/PageHeader';
import DpGenerator from './DpGenerator';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'DP Generator | GDGOC LASU',
  description:
    'Make a GDG on Campus LASU display picture in seconds — add your name, role and photo, pick a template, and download a watermarked PNG. Free, no sign-in.',
};

export default function DpPage() {
  return (
    <main className={styles.main}>
      <PageHeader
        eyebrow="DP generator"
        title="Wear the chapter."
        subtitle="Put your name, role and photo on a GDGOC LASU display picture. It renders in your browser, downloads as a PNG, and takes about thirty seconds."
      >
        <Link href="/join" className="btn-primary">
          Join the community
        </Link>
      </PageHeader>

      <section className={styles.studioSection}>
        <div className="container">
          <DpGenerator />
        </div>
      </section>
    </main>
  );
}
