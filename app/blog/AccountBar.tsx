'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGoogleAuth } from '../lib/auth/GoogleAuth';
import styles from './AccountBar.module.css';

function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?';
}

export default function AccountBar() {
  const { user, signOut } = useGoogleAuth();
  const pathname = usePathname();
  if (!user) return null;

  const isOnWrite = pathname?.startsWith('/blog/write');

  return (
    <div className={styles.bar}>
      <div className={styles.who}>
        {user.picture ? (
          <Image
            src={user.picture}
            alt=""
            width={44}
            height={44}
            className={styles.avatar}
          />
        ) : (
          <span className={styles.avatar} aria-hidden="true">
            {initialOf(user.name)}
          </span>
        )}
        <span className={styles.names}>
          <span className={styles.name}>{user.name}</span>
          <span className={styles.email}>{user.email}</span>
        </span>
      </div>

      <div className={styles.links}>
        {isOnWrite ? (
          <Link href="/blog/mine" className={styles.link}>
            My posts
          </Link>
        ) : (
          <Link href="/blog/write" className={`${styles.link} ${styles.linkPrimary}`}>
            New post
          </Link>
        )}
        <button type="button" onClick={signOut} className={styles.link}>
          Sign out
        </button>
      </div>
    </div>
  );
}
