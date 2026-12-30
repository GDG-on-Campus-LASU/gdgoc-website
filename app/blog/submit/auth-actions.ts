"use server";

import { redirect } from "next/navigation";
import { adminAuth, adminSiteOrigin, clearAdminSession } from "../../lib/admin-session";

export async function signInContributor() {
  const origin = adminSiteOrigin();
  const auth = await adminAuth(true);
  if (!origin || !auth) redirect("/blog/submit?notice=signin-failed");

  const { data, error } = await auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: new URL("/auth/blog-callback", origin).href },
  });
  if (error || !data.url) redirect("/blog/submit?notice=signin-failed");
  redirect(data.url);
}

export async function signOutContributor() {
  const auth = await adminAuth(true);
  if (auth) await clearAdminSession(auth);
  redirect("/blog/submit");
}
