import { NextResponse } from "next/server";
import { adminAuth, adminSiteOrigin, clearAdminSession, requireAdmin } from "../../lib/admin-session";

export async function GET(request: Request) {
  const origin = adminSiteOrigin();
  const headers = { "Cache-Control": "private, no-store" };
  if (!origin) return new Response("Sign-in is unavailable.", { status: 503, headers });

  const finish = (path: string) => NextResponse.redirect(new URL(path, origin), { status: 303, headers });
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return finish("/admin?notice=signin-failed");

  const auth = await adminAuth(true);
  if (!auth) return finish("/admin?notice=signin-failed");

  const { error } = await auth.exchangeCodeForSession(code);
  if (error) return finish("/admin?notice=signin-failed");

  const access = await requireAdmin(auth);
  if (access === "approved") return finish("/admin");

  await clearAdminSession(auth);
  return finish(access === "forbidden" ? "/admin?notice=denied" : "/admin?notice=signin-failed");
}
