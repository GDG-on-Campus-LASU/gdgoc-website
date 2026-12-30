import { NextResponse } from "next/server";
import { adminAuth, adminSiteOrigin, clearAdminSession, requireContributor } from "../../lib/admin-session";

export async function GET(request: Request) {
  const origin = adminSiteOrigin();
  const headers = { "Cache-Control": "private, no-store" };
  if (!origin) return new Response("Sign-in is unavailable.", { status: 503, headers });

  const finish = (ok: boolean) => NextResponse.redirect(
    new URL(ok ? "/blog/submit" : "/blog/submit?notice=signin-failed", origin), { status: 303, headers },
  );
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return finish(false);
  const auth = await adminAuth(true);
  if (!auth) return finish(false);
  const { error } = await auth.exchangeCodeForSession(code);
  if (error) return finish(false);
  if (await requireContributor(auth) === "approved") return finish(true);
  await clearAdminSession(auth);
  return finish(false);
}
