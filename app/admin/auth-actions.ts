"use server";

import { redirect } from "next/navigation";
import { adminAuth, adminSiteOrigin, clearAdminSession } from "../lib/admin-session";

export async function signInWithGoogle() {
  const origin = adminSiteOrigin();
  const auth = await adminAuth(true);
  if (!origin || !auth) redirect("/admin?notice=signin-failed");

  const { data, error } = await auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: new URL("/auth/callback", origin).href },
  });
  if (error || !data.url) redirect("/admin?notice=signin-failed");
  redirect(data.url);
}

export async function signOutAdmin() {
  const auth = await adminAuth(true);
  if (auth) await clearAdminSession(auth);
  redirect("/admin");
}
