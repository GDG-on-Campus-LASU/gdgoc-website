import "server-only";

import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { adminApproval, verifiedGoogleEmail } from "./admin-approval";

const sessionCookie = "gdgoc-admin";

export function isAdminCookie(name: string) {
  return name === sessionCookie || /^gdgoc-admin\.\d+$/.test(name);
}

export function adminSiteOrigin() {
  try {
    const url = new URL(process.env.SITE_ORIGIN ?? "");
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.protocol === "https:" || (local && url.protocol === "http:")) return url.origin;
  } catch {
    // Missing or invalid origins disable sign-in rather than trusting request headers.
  }
  return null;
}

export function createAdminAuth(cookieMethods: CookieMethodsServer) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const origin = adminSiteOrigin();
  if (!url || !key || !origin) return null;

  return createServerClient(url, key, {
    cookies: cookieMethods,
    cookieOptions: { name: sessionCookie, path: "/", httpOnly: true, sameSite: "lax", secure: origin.startsWith("https:") },
  }).auth;
}

export async function adminAuth(writable: boolean) {
  const jar = await cookies();
  return createAdminAuth({
    getAll: () => jar.getAll(),
    setAll: (updates) => {
      if (writable) for (const { name, value, options } of updates) jar.set(name, value, options);
    },
  });
}

type SessionAuth = Awaited<ReturnType<typeof adminAuth>>;

async function sessionUser(auth?: SessionAuth) {
  const client = auth === undefined ? await adminAuth(true) : auth;
  if (!client) return "unavailable";
  const { data, error } = await client.getUser();
  if (error) {
    return isAuthSessionMissingError(error) || error.status === 401 || error.status === 403
      ? "unauthenticated"
      : "unavailable";
  }
  return data.user ?? "unauthenticated";
}

export async function requireAdmin(auth?: SessionAuth) {
  const user = await sessionUser(auth);
  return typeof user === "string" ? user : adminApproval(user, process.env.ADMIN_GOOGLE_EMAILS ?? "");
}

export async function requireContributor(auth?: SessionAuth) {
  const user = await sessionUser(auth);
  return typeof user === "string" ? user : verifiedGoogleEmail(user) ? "approved" : "forbidden";
}

export async function clearAdminSession(auth: NonNullable<Awaited<ReturnType<typeof adminAuth>>>) {
  await auth.signOut({ scope: "local" });
  const jar = await cookies();
  for (const { name } of jar.getAll()) {
    if (isAdminCookie(name)) jar.delete(name);
  }
}
