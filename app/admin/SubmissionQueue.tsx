"use client";

import { useActionState } from "react";
import type { ContentResult } from "../lib/content-input";
import { approveSubmission, declineSubmission } from "../blog/submission-actions";

type Entry = { id: string; title: string; author_name: string; body: string };
type ReviewResult = Exclude<ContentResult, { ok: true }> | { ok: true; approved: boolean };
const messages = {
  unauthenticated: "Your session ended. Sign in again before reviewing submissions.",
  forbidden: "Your account no longer has admin access.",
  invalid: "Choose a valid submission and review action.",
  not_found: "This submission is no longer pending. Reload the page to update the queue.",
  unavailable: "We couldn’t confirm the decision. Reload the page before trying again.",
};
const button = "min-h-11 cursor-pointer rounded-full border-2 px-4 py-2 font-bold disabled:cursor-wait disabled:opacity-60";

export function SubmissionQueue({ entries }: { entries: Entry[] }) {
  const [result, decide, pending] = useActionState(async (_: ReviewResult | null, form: FormData): Promise<ReviewResult> => {
    const decision = form.get("decision");
    if (decision !== "approve" && decision !== "decline") return { ok: false, code: "invalid" };
    try {
      const next = await (decision === "approve" ? approveSubmission : declineSubmission)(null, form);
      return next.ok ? { ok: true, approved: decision === "approve" } : next;
    } catch {
      return { ok: false, code: "unavailable" };
    }
  }, null);
  return <div className="grid gap-3" aria-busy={pending}>
    <div role="status" className="font-semibold">{pending ? "Saving decision…" : result?.ok ? result.approved ? "Article published." : "Submission declined." : null}</div>
    {result?.ok === false && <p role="alert" className="font-semibold text-red-800">{messages[result.code]}</p>}
    {entries.length === 0 ? <p>No submissions are waiting for review.</p> : <ul className="grid gap-4">
      {entries.map(({ id, title, author_name, body }) => <li key={id} className="grid gap-3 border-t border-neutral-300 pt-4">
        <h4 className="text-lg font-bold [overflow-wrap:anywhere]">{title}</h4>
        <p className="text-neutral-700 [overflow-wrap:anywhere]">By {author_name}</p>
        <details className="rounded-lg border border-neutral-400 p-3">
          <summary className="cursor-pointer font-semibold" aria-label={`Read submission: ${title}`}>Read full submission</summary>
          <p className="mt-3 max-w-prose whitespace-pre-wrap [overflow-wrap:anywhere]">{body}</p>
        </details>
        <form action={decide} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={id} />
          <button className={`${button} bg-[var(--ink)] text-white hover:bg-neutral-700`} disabled={pending} type="submit" name="decision" value="approve" aria-label={`Approve and publish: ${title}`}>Approve and publish</button>
          <button className={`${button} hover:bg-[var(--pink)]`} disabled={pending} type="submit" name="decision" value="decline" aria-label={`Decline: ${title}`} onClick={(event) => {
            if (!window.confirm("Decline this submission? It will not be published.")) event.preventDefault();
          }}>Decline</button>
        </form>
      </li>)}
    </ul>}
  </div>;
}
