import type { Metadata } from 'next';
import DpGenerator from './DpGenerator';
import DpHero from './DpHero';
import { Masthead } from '../Masthead';
import { SiteFooter } from '../SiteFooter';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'DP Generator | GDGOC LASU',
  description:
    'Make a GDG on Campus LASU display picture in seconds — add your name, role and photo, pick a template, and download a watermarked PNG. Free, no sign-in.',
};

export default function DpPage() {
  return (
    <>
    <Masthead />
    <main id="main" className={styles.main}>
      <DpHero />

      <section id="studio" className={styles.studioSection}>
        <div className="container">
          <DpGenerator />
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
