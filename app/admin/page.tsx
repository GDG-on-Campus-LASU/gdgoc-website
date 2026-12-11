import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Mark } from "../Masthead";
import { adminAuth, requireAdmin } from "../lib/admin-session";
import { signInWithGoogle } from "./auth-actions";
import { AdminDashboard } from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Admin | GDGOC LASU",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ notice?: string | string[] }> };

async function AdminAccess({ searchParams }: Props) {
  const [{ notice }, access] = await Promise.all([
    searchParams,
    adminAuth(false).then(requireAdmin),
  ]);

  if (access === "approved") return <AdminDashboard />;

  const message = access === "unavailable"
    ? "Sign-in is unavailable right now. Try again later."
    : notice === "denied" || access === "forbidden"
      ? "That Google account doesn’t have admin access. Try your approved account."
      : notice === "signin-failed"
        ? "Google sign-in didn’t finish. Please try again."
        : null;

  return (
    <div className="mx-auto my-auto grid w-full max-w-lg gap-4 rounded-2xl border-2 bg-white p-6 sm:p-10">
      <Mark className="w-12" />
      <h1 className="text-4xl leading-none font-black sm:text-5xl">Chapter admin</h1>
      <p>Use the Google account approved by your chapter’s site maintainer.</p>
      {message && <p role="alert" className="rounded-xl bg-[var(--pink)] p-3 font-semibold">{message}</p>}
      {access !== "unavailable" && (
        <form action={signInWithGoogle}>
          <button className="button" type="submit">Sign in with Google</button>
        </form>
      )}
      <Link className="w-fit underline underline-offset-4" href="/">Back to the chapter site</Link>
    </div>
  );
}

export default function AdminPage({ searchParams }: Props) {
  return (
    <main className="grid min-h-dvh gap-5 px-[var(--gutter)] py-10">
      <Suspense fallback={<p className="m-auto" role="status">Checking sign-in…</p>}>
        <AdminAccess searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
