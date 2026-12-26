import type { Metadata } from 'next';
import SignInGate from '../../components/SignInGate';
import MySubmissions from './MySubmissions';
import MyPostsHero from './MyPostsHero';
import styles from '../submissions.module.css';

export const metadata: Metadata = {
  title: 'My posts | GDGOC LASU',
  robots: { index: false, follow: false },
};

export default function MyPostsPage() {
  return (
    <main className={styles.main}>
      <MyPostsHero />
      <section className={styles.section}>
        <div className="container">
          <div className={styles.panel}>
            <SignInGate>
              <MySubmissions />
            </SignInGate>
          </div>
        </div>
      </section>
    </main>
  );
}
