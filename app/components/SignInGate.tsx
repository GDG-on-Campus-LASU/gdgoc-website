'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useGoogleAuth } from '../lib/auth/GoogleAuth';
import styles from './SignInGate.module.css';

export default function SignInGate({ children }: { children: ReactNode }) {
  const { isConfigured, credential, account, renderButton } = useGoogleAuth();
  const buttonRef = useRef<HTMLDivElement>(null);
  const isSignedIn = credential !== null;

  useEffect(() => {
    if (!isSignedIn && buttonRef.current) renderButton(buttonRef.current);
  }, [isSignedIn, renderButton]);

  return (
    <>
      {/* Hidden rather than removed when a sign-in expires, so unsaved writing is still there afterwards. */}
      {account && <div key={account} style={{ display: isSignedIn ? 'contents' : 'none' }}>{children}</div>}
      {!isSignedIn && (isConfigured ? (
        <div className={styles.gate}>
          <h2 className="heading-font">{account ? 'Sign in again to continue' : 'Sign in to write for us'}</h2>
          <p>
            {account
              ? `Your sign-in expired. Use ${account} to get back to where you were.`
              : 'Use any Google account. Your name becomes the byline on your post, and your email stays private.'}
          </p>
          <div ref={buttonRef} className={styles.button} />
        </div>
      ) : (
        <div className={styles.gate} role="alert">
          <h2 className="heading-font">Writing is not switched on yet</h2>
          <p>Sign-in is not configured for this site. Please check back soon.</p>
        </div>
      ))}
    </>
  );
}
