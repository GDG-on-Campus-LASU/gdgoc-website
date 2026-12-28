'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useGoogleAuth } from '../lib/auth/GoogleAuth';
import styles from './SignInGate.module.css';

export default function SignInGate({ children }: { children: ReactNode }) {
  const { isConfigured, credential, renderButton } = useGoogleAuth();
  const buttonRef = useRef<HTMLDivElement>(null);
  const isSignedIn = credential !== null;

  useEffect(() => {
    if (!isSignedIn && buttonRef.current) renderButton(buttonRef.current);
  }, [isSignedIn, renderButton]);

  if (isSignedIn) return <>{children}</>;

  if (!isConfigured) {
    return (
      <div className={styles.gate} role="alert">
        <h2 className="heading-font">Writing is not switched on yet</h2>
        <p>Sign-in is not configured for this site. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className={styles.gate}>
      <h2 className="heading-font">Sign in to write for us</h2>
      <p>
        Use any Google account. Your name becomes the byline on your post, and your email stays
        private.
      </p>
      <div ref={buttonRef} className={styles.button} />
    </div>
  );
}
