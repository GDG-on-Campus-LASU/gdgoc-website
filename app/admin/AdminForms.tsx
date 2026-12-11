"use client";

import { useActionState, useId, useState, type ReactNode } from "react";
import type { ContentResult, FieldErrors } from "../lib/content-input";
import { addEvent, deleteArticle, deleteEvent, deleteMember, publishArticle, saveMember } from "./content-actions";

type Action = (state: ContentResult | null, form: FormData) => Promise<ContentResult>;
type Member = { id: string; name: string; role: string; academicYearStart: number | null; portrait?: string; socials: { x?: string; instagram?: string; linkedin?: string; github?: string } };
const control = "w-full rounded-lg border border-neutral-500 bg-white px-3 py-2 text-base aria-invalid:border-red-700";
const primary = "min-h-11 w-fit cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 font-bold text-white hover:bg-neutral-700 disabled:cursor-wait disabled:opacity-60";
const secondary = "min-h-11 w-fit cursor-pointer rounded-full border border-current px-4 py-2 font-bold hover:bg-[var(--yellow)]";

const failureCopy = {
  unauthenticated: "Your session ended. Sign in again before saving.",
  forbidden: "Your account no longer has admin access.",
  invalid: "Check the highlighted fields and try again.",
  not_found: "This record is no longer available. Reload the page and try again.",
  unavailable: "The change could not be confirmed. Reload the page before trying again.",
};

function Field({ name, label, error, initial = "", type = "text", required, maxLength, multiline, hint }: {
  name: string; label: string; error?: string; initial?: string; type?: string; required?: boolean; maxLength?: number; multiline?: boolean; hint?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(initial);
  const common = { id, name, value, required, maxLength, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? `${id}-help` : undefined, className: control };
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">{label}</label>
      {multiline ? <textarea {...common} rows={name === "body" ? 10 : 4} onChange={(event) => setValue(event.target.value)} />
        : <input {...common} type={type} onChange={(event) => setValue(event.target.value)} />}
      {(error || hint) && <p id={`${id}-help`} className={`text-sm ${error ? "font-semibold text-red-800" : "text-neutral-700"}`}>{error || hint}</p>}
    </div>
  );
}

function ContentForm({ action, submit, success, clear, children }: {
  action: Action; submit: string; success: string; clear?: boolean; children: (errors: FieldErrors) => ReactNode;
}) {
  const [version, setVersion] = useState(0);
  const [result, run, pending] = useActionState(async (previous: ContentResult | null, data: FormData) => {
    const next = await action(previous, data);
    if (next.ok && clear) setVersion((value) => value + 1);
    return next;
  }, null);
  const errors = result?.ok === false ? result.fieldErrors ?? {} : {};
  return (
    <form action={run} className="grid gap-4" aria-busy={pending}>
      <fieldset key={version} disabled={pending} className="grid min-w-0 gap-4">
        <legend className="sr-only">{submit}</legend>
        {children(errors)}
      </fieldset>
      {result?.ok === false && <p role="alert" className="font-semibold text-red-800">{errors.id ?? failureCopy[result.code]}</p>}
      {result?.ok && <p role="status" className="font-semibold">{success}</p>}
      <button type="submit" className={primary} disabled={pending}>{pending ? "Working…" : submit}</button>
    </form>
  );
}

export function MemberForm({ member }: { member?: Member }) {
  const portraitId = useId();
  return (
    <ContentForm action={saveMember} submit={member ? "Save changes" : "Add member"} success={member ? "Member updated." : "Member added."} clear={!member}>
      {(errors) => <>
        {member && <input type="hidden" name="id" value={member.id} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="name" label="Name" initial={member?.name} error={errors.name} required maxLength={120} />
          <Field name="role" label="Role" initial={member?.role} error={errors.role} required maxLength={120} />
        </div>
        <Field name="academicYear" label="Academic year" initial={member?.academicYearStart ? `${member.academicYearStart}/${member.academicYearStart + 1}` : ""} error={errors.academicYear} maxLength={9} hint="Leave blank for the current team. For a past team, enter a year like 2024/2025." />
        <div className="grid gap-1">
          <label htmlFor={portraitId} className="font-bold">Portrait (optional)</label>
          <input className={control} id={portraitId} name="portrait" type="file" accept="image/jpeg,image/png,image/webp" aria-invalid={Boolean(errors.portrait)} aria-describedby={`${portraitId}-help`} />
          <p id={`${portraitId}-help`} className={errors.portrait ? "text-sm font-semibold text-red-800" : "text-sm text-neutral-700"}>{errors.portrait ?? "JPEG, PNG or WebP, up to 2 MB."}</p>
          {member?.portrait && <label className="flex items-center gap-2"><input type="checkbox" name="removePortrait" /> Remove the current portrait</label>}
        </div>
        <details className="rounded-lg border border-neutral-400 p-3">
          <summary className="cursor-pointer font-semibold">Social links (optional){["x", "instagram", "linkedin", "github"].some((field) => errors[field]) ? ": check the links" : ""}</summary>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field name="x" label="X" type="url" initial={member?.socials.x} error={errors.x} maxLength={2048} />
            <Field name="instagram" label="Instagram" type="url" initial={member?.socials.instagram} error={errors.instagram} maxLength={2048} />
            <Field name="linkedin" label="LinkedIn" type="url" initial={member?.socials.linkedin} error={errors.linkedin} maxLength={2048} />
            <Field name="github" label="GitHub" type="url" initial={member?.socials.github} error={errors.github} maxLength={2048} />
          </div>
        </details>
      </>}
    </ContentForm>
  );
}

export function EventForm() {
  return <ContentForm action={addEvent} submit="Add event" success="Event added." clear>
    {(errors) => <>
      <Field name="title" label="Event title" error={errors.title} required maxLength={160} />
      <Field name="startsAt" label="Start date and time in Lagos" error={errors.startsAt} type="datetime-local" required />
      <Field name="description" label="Description (optional)" error={errors.description} maxLength={2000} multiline />
      <Field name="registrationUrl" label="Registration link (optional)" error={errors.registrationUrl} type="url" maxLength={2048} hint="Use the full HTTPS link to your registration page." />
    </>}
  </ContentForm>;
}

export function BlogForm() {
  return <ContentForm action={publishArticle} submit="Publish article" success="Article published." clear>
    {(errors) => <>
      <Field name="title" label="Article title" error={errors.title} required maxLength={160} />
      <Field name="authorName" label="Student byline" error={errors.authorName} required maxLength={120} />
      <Field name="body" label="Full article" error={errors.body} required maxLength={30000} multiline hint="Plain text. Use blank lines to separate paragraphs." />
    </>}
  </ContentForm>;
}

export function DeleteContent({ id, name, kind }: { id: string; name: string; kind: "member" | "event" | "article" }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) return <button className={secondary} type="button" onClick={() => setConfirming(true)}>Delete {kind}</button>;
  const action = { member: deleteMember, event: deleteEvent, article: deleteArticle }[kind];
  return (
    <div className="grid gap-3 rounded-xl bg-[var(--pink)] p-4">
      <p><strong>Delete {name}?</strong> It will no longer appear on the public site.</p>
      <ContentForm action={action} submit="Confirm deletion" success="Deleted.">
        {() => <input type="hidden" name="id" value={id} />}
      </ContentForm>
      <button className={secondary} type="button" onClick={() => setConfirming(false)}>Cancel</button>
    </div>
  );
}
