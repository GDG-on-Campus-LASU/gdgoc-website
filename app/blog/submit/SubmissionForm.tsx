"use client";

import { useActionState, useState } from "react";
import { submitArticle } from "../submission-actions";
import type { ContentResult } from "../../lib/content-input";

const fields = [
  { name: "title", label: "Title", limit: 160 },
  { name: "authorName", label: "Public byline", limit: 120 },
  { name: "body", label: "Article text", limit: 30000 },
] as const;
const empty = { title: "", authorName: "", body: "" };
const messages = {
  unauthenticated: "Your session ended. Copy your text before signing in again.",
  forbidden: "You need a verified Google account to submit. Copy your text before switching accounts.",
  invalid: "Check the highlighted fields and try again.",
  not_found: "The submission is no longer available.",
  unavailable: "We couldn’t confirm your submission. Keep a copy of your text before leaving this page.",
};

export function SubmissionForm() {
  const [values, setValues] = useState(empty);
  const [result, submit, pending] = useActionState(async (_: ContentResult | null, form: FormData): Promise<ContentResult> => {
    try {
      const next = await submitArticle(null, form);
      if (next.ok) setValues(empty);
      return next;
    } catch {
      return { ok: false, code: "unavailable" };
    }
  }, null);
  const errors = result?.ok === false ? result.fieldErrors : undefined;
  return <form action={submit} aria-busy={pending} className="grid gap-5 border-t border-neutral-400 pt-6">
    <fieldset disabled={pending} className="grid min-w-0 gap-4">
      <legend className="sr-only">Article details</legend>
      {fields.map(({ name, label, limit }) => {
        const hint = errors?.[name] ?? (name === "authorName" ? "The name readers will see if your article is published." : name === "body" ? "Use plain text. Leave a blank line between paragraphs." : null);
        const props = {
          id: `submission-${name}`, name, required: true, maxLength: limit, value: values[name],
          "aria-invalid": Boolean(errors?.[name]), "aria-describedby": hint ? `submission-${name}-help` : undefined,
          className: "w-full rounded-xl border border-neutral-500 bg-white px-4 py-3 text-base aria-invalid:border-red-700",
          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues({ ...values, [name]: event.target.value }),
        };
        return <div key={name} className="grid gap-1">
          <label htmlFor={props.id} className="font-bold">{label}</label>
          {name === "body" ? <textarea {...props} rows={10} /> : <input {...props} />}
          {hint && <p id={`submission-${name}-help`} className={errors?.[name] ? "text-sm font-semibold text-red-800" : "text-sm text-neutral-700"}>{hint}</p>}
        </div>;
      })}
    </fieldset>
    {result?.ok === false && <p role="alert" className="font-semibold text-red-800">{messages[result.code]}</p>}
    {result?.ok && <p role="status" className="font-semibold">Submitted for review. Your article is not public yet.</p>}
    <button className="button w-fit disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">{pending ? "Submitting…" : "Submit for review"}</button>
  </form>;
}
