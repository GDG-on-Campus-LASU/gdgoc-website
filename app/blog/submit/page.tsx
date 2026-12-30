import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Masthead } from "../../Masthead";
import { adminAuth, requireContributor } from "../../lib/admin-session";
import { signInContributor, signOutContributor } from "./auth-actions";
import { SubmissionForm } from "./SubmissionForm";
import styles from "../blog.module.css";

export const metadata: Metadata = {
  title: "Submit an article | GDGOC LASU",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ notice?: string | string[] }> };

async function SubmitAccess({ searchParams }: Props) {
  const [{ notice }, access] = await Promise.all([searchParams, adminAuth(false).then(requireContributor)]);
  if (access === "approved") return <>
    <SubmissionForm />
    <form action={signOutContributor}>
      <button type="submit" className="min-h-11 cursor-pointer font-semibold underline underline-offset-4">Sign out</button>
    </form>
  </>;
  const message = access === "unavailable" ? "Sign-in is unavailable right now. Try reloading in a moment."
    : access === "forbidden" ? "Use a Google account with a verified email address."
      : notice === "signin-failed" ? "Google sign-in didn’t finish. Please try again." : null;
  return <div className="grid justify-items-start gap-4">
    <p>Sign in with a verified Google account to submit your article.</p>
    {message && <p role="alert" className="font-semibold text-red-800">{message}</p>}
    {access !== "unavailable" && <form action={signInContributor}>
      <button type="submit" className="button">Sign in with Google</button>
    </form>}
  </div>;
}

export default function SubmitPage({ searchParams }: Props) {
  return <>
    <Masthead page="blog" />
    <main id="main" className={styles.journal}>
      <div className={styles.column}>
        <Link href="/blog" className={styles.readLink}>Back to the blog</Link>
        <header className={styles.heading}>
          <h1 className={styles.title}>Submit an article</h1>
          <p className={styles.note}><strong>Review required:</strong> An admin must approve your article before it appears on the blog.</p>
        </header>
        <Suspense fallback={<p role="status">Checking sign-in…</p>}><SubmitAccess searchParams={searchParams} /></Suspense>
      </div>
    </main>
  </>;
}
