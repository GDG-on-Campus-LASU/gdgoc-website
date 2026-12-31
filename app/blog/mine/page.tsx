import type { Metadata } from 'next';
import SignInGate from '../../components/SignInGate';
import MySubmissions from './MySubmissions';
import MyPostsHero from './MyPostsHero';
import { WriterProvider } from '../../providers';
import { Masthead } from '../../Masthead';
import { SiteFooter } from '../../SiteFooter';
import styles from '../submissions.module.css';

export const metadata: Metadata = {
  title: 'My posts | GDGOC LASU',
  robots: { index: false, follow: false },
};

export default function MyPostsPage() {
  return (
    <>
    <Masthead page="blog" />
    <main id="main" className={styles.main}>
      <MyPostsHero />
      <section className={styles.section}>
        <div className="container">
          <div className={styles.panel}>
            <WriterProvider><SignInGate>
              <MySubmissions />
            </SignInGate></WriterProvider>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
