"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { getQueryClient } from "./lib/api/queryClient";
import { GoogleAuthProvider } from "./lib/auth/GoogleAuth";

// Used only by the pages that write to the chapter API, so other pages load neither library.
export function ApiProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}

/** Adds Google sign-in, which loads a script from Google. */
export function WriterProvider({ children }: { children: ReactNode }) {
  return <ApiProvider><GoogleAuthProvider>{children}</GoogleAuthProvider></ApiProvider>;
}
