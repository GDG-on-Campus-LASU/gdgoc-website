'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';
const STORAGE_KEY = 'gdgoc-google-credential';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

export interface GoogleUser {
  name: string;
  email: string;
  picture: string;
}

interface Session {
  credential: string;
  user: GoogleUser;
  expiresAt: number;
}

interface GoogleAuthValue {
  isConfigured: boolean;
  isReady: boolean;
  credential: string | null;
  user: GoogleUser | null;
  /** The last account signed in here. Outlives an expired sign-in, so unsaved work can wait for its owner. */
  account: string | null;
  signOut: () => void;
  renderButton: (element: HTMLElement) => void;
}

interface CredentialResponse {
  credential: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: CredentialResponse) => void;
        auto_select?: boolean;
      }) => void;
      renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
      disableAutoSelect: () => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

function decodeSession(credential: string): Session | null {
  try {
    const payload = credential.split('.')[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    );
    const claims = JSON.parse(json) as {
      exp?: number;
      email?: string;
      name?: string;
      picture?: string;
    };
    if (!claims.exp || !claims.email) return null;
    const expiresAt = claims.exp * 1000;
    if (expiresAt <= Date.now()) return null;
    return {
      credential,
      expiresAt,
      user: {
        email: claims.email,
        name: claims.name ?? claims.email.split('@')[0] ?? claims.email,
        picture: claims.picture ?? '',
      },
    };
  } catch {
    return null;
  }
}

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement('script');
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () => reject(new Error('Google sign-in failed to load.')));
    if (!existing) {
      script.src = SCRIPT_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

const storeListeners = new Set<() => void>();

function subscribeToStoredCredential(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function readStoredCredential(): string | null {
  return sessionStorage.getItem(STORAGE_KEY);
}

function readServerCredential(): string | null {
  return null;
}

function writeStoredCredential(credential: string | null) {
  if (credential) sessionStorage.setItem(STORAGE_KEY, credential);
  else sessionStorage.removeItem(STORAGE_KEY);
  storeListeners.forEach((listener) => listener());
}

const GoogleAuthContext = createContext<GoogleAuthValue | null>(null);

export function GoogleAuthProvider({ children }: { children: ReactNode }) {
  const storedCredential = useSyncExternalStore(
    subscribeToStoredCredential,
    readStoredCredential,
    readServerCredential,
  );
  const session = useMemo(
    () => (storedCredential ? decodeSession(storedCredential) : null),
    [storedCredential],
  );
  const [account, setAccount] = useState<string | null>(null);
  if (session && session.user.email !== account) setAccount(session.user.email);
  const [isScriptReady, setIsScriptReady] = useState(false);
  const pendingButtons = useRef<HTMLElement[]>([]);

  const signOut = useCallback(() => {
    window.google?.accounts.id.disableAutoSelect();
    writeStoredCredential(null);
    setAccount(null);
  }, []);

  const acceptCredential = useCallback((credential: string) => {
    if (decodeSession(credential)) writeStoredCredential(credential);
  }, []);

  useEffect(() => {
    if (!session) return;
    const timeout = window.setTimeout(() => writeStoredCredential(null), Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [session]);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => acceptCredential(response.credential),
        });
        setIsScriptReady(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [acceptCredential]);

  useEffect(() => {
    if (!isScriptReady || !window.google) return;
    for (const element of pendingButtons.current) {
      window.google.accounts.id.renderButton(element, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
      });
    }
    pendingButtons.current = [];
  }, [isScriptReady]);

  const renderButton = useCallback(
    (element: HTMLElement) => {
      if (isScriptReady && window.google) {
        window.google.accounts.id.renderButton(element, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'signin_with',
        });
      } else {
        pendingButtons.current.push(element);
      }
    },
    [isScriptReady],
  );

  const value = useMemo<GoogleAuthValue>(
    () => ({
      isConfigured: CLIENT_ID.length > 0,
      isReady: isScriptReady,
      credential: session?.credential ?? null,
      user: session?.user ?? null,
      account,
      signOut,
      renderButton,
    }),
    [isScriptReady, session, account, signOut, renderButton],
  );

  return <GoogleAuthContext.Provider value={value}>{children}</GoogleAuthContext.Provider>;
}

export function useGoogleAuth(): GoogleAuthValue {
  const value = useContext(GoogleAuthContext);
  if (!value) throw new Error('useGoogleAuth must be used inside GoogleAuthProvider.');
  return value;
}
