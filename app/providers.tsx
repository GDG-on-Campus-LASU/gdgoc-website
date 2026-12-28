'use client';

/**
 * Client-side providers, mounted once in the root layout.
 *
 * The QueryClient comes from getQueryClient() rather than being constructed
 * here: during a server render this file runs too, and a module-level client
 * would be shared across requests — one visitor's cached data served to the
 * next. See app/lib/api/queryClient.ts.
 *
 * Devtools are imported statically but rendered only outside production, so
 * the bundler drops them from the production build.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { getQueryClient } from './lib/api/queryClient';
import { GoogleAuthProvider } from './lib/auth/GoogleAuth';

export default function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <GoogleAuthProvider>{children}</GoogleAuthProvider>
      {process.env.NODE_ENV !== 'production' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
