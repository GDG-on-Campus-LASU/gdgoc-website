"use client";

import { useActionState, useId, useState, type ReactNode } from "react";
import type { GalleryResult, FieldErrors } from "../lib/content-input";
import { leaveOutList, memberColumns, parseCsv, publicMembers } from "../lib/member-names";
import { saveCodeOfConduct } from "./content-actions";
import { createGalleryAlbum, deleteGalleryAlbum, importDrivePhotos, publishGalleryPhoto, removeGalleryPhoto } from "./gallery-actions";
import { saveMembers, syncEventsNow } from "./sync-actions";

type Action = (state: null, form: FormData) => Promise<GalleryResult>;
const control = "w-full rounded-lg border border-neutral-500 bg-white px-3 py-2 text-base aria-invalid:border-red-700";
const primary = "min-h-11 w-fit cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 font-bold text-white hover:bg-neutral-700 disabled:cursor-wait disabled:opacity-60";
const secondary = "min-h-11 w-fit cursor-pointer rounded-full border border-current px-4 py-2 font-bold hover:bg-[var(--yellow)]";

const failureCopy = {
  unauthenticated: "Your session ended. Sign in again before saving.",
  forbidden: "Your account no longer has admin access.",
  invalid: "Check the highlighted fields and try again.",
  not_found: "This record is no longer available. Reload the page and try again.",
  not_empty: "Remove the album’s photos before deleting it.",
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
  const [result, run, pending] = useActionState(async (_: GalleryResult | null, data: FormData) => {
    const next = await action(null, data);
    if (next.ok && clear) setVersion((value) => value + 1);
    return next;
  }, null);
  const errors = !pending && result?.ok === false ? result.fieldErrors ?? {} : {};
  return (
    <form action={run} className="grid gap-4" aria-busy={pending}>
      <fieldset key={version} disabled={pending} className="grid min-w-0 gap-4">
        <legend className="sr-only">{submit}</legend>
        {children(errors)}
      </fieldset>
      {!pending && result?.ok === false && <p role="alert" className="font-semibold text-red-800">{errors.id ?? failureCopy[result.code]}</p>}
      {!pending && result?.ok && <p role="status" className="font-semibold">{success}</p>}
      <button type="submit" className={primary} disabled={pending}>{pending ? "Working…" : submit}</button>
    </form>
  );
}

export function ConductForm({ body }: { body: string }) {
  return <ContentForm action={saveCodeOfConduct} submit="Save code of conduct" success="Code of conduct saved.">
    {(errors) => <Field name="body" label="Full text" initial={body} error={errors.body} required maxLength={30000} multiline hint="Start a line with ## and a space for a section title, or - and a space for a bullet point. Put ** on both sides of words to make them bold. Use blank lines to separate paragraphs. Saving replaces the public text." />}
  </ContentForm>;
}

export function SyncEventsForm() {
  // A dropped connection rejects the call. Uncaught, it would replace the whole admin page.
  const action = () => syncEventsNow().catch(() => ({ ok: false, code: "unavailable" }) as const);
  return <ContentForm action={action} submit="Sync events now" success="Events are up to date.">
    {() => <p>This can take up to a minute. Keep this page open.</p>}
  </ContentForm>;
}

export function MembersForm() {
  const id = useId();
  const [saved, setSaved] = useState("");

  // The file is read here in the browser, so emails and other details never leave the admin's device.
  async function upload(_: null, form: FormData): Promise<GalleryResult> {
    const file = form.get("members");
    const rows = file instanceof File ? parseCsv(await file.text()) : [];
    const wrong = { ok: false, code: "invalid", fieldErrors: { members: "This doesn’t look like the member list. Download it from the Members page of the GDG dashboard and choose that CSV file." } } as const;
    if (!rows.length || !memberColumns.every((column) => column in rows[0])) return wrong;
    const members = publicMembers(rows, leaveOutList(String(form.get("leaveOut") ?? "")));
    if (!members.length) return wrong;
    const result = await saveMembers({ total: rows.length, members }).catch(() => ({ ok: false, code: "unavailable" }) as const);
    if (result.ok) setSaved(`Community page updated: ${rows.length.toLocaleString("en-NG")} members, ${members.length.toLocaleString("en-NG")} names shown.`);
    return result;
  }

  return <ContentForm action={upload} submit="Update member names" success={saved} clear>
    {(errors) => <>
      <div className="grid gap-1">
        <label className="font-bold" htmlFor={`${id}-file`}>Member list (CSV)</label>
        <input className={control} id={`${id}-file`} name="members" type="file" accept=".csv,text/csv" required aria-invalid={Boolean(errors.members)} aria-describedby={`${id}-help`} />
        <p id={`${id}-help`} className={`text-sm ${errors.members ? "font-semibold text-red-800" : "text-neutral-700"}`}>{errors.members ?? "Only a first name, last initial and event count are sent and shown. Emails stay on your device."}</p>
      </div>
      <Field name="leaveOut" label="Emails to leave out (optional)" multiline hint="Anyone who asked not to be shown, one per line. This list isn’t saved, so keep your own copy and paste it every time." />
    </>}
  </ContentForm>;
}

export function AlbumForm() {
  return <ContentForm action={createGalleryAlbum} submit="Create album" success="Album created." clear>
    {(errors) => <Field name="title" label="Album name" error={errors.title} required maxLength={120} />}
  </ContentForm>;
}

type AlbumOption = { id: string; title: string };

function AlbumSelect({ albums, error }: { albums: AlbumOption[]; error?: string }) {
  const id = useId();
  const [value, setValue] = useState("");
  return <>
    <label className="grid gap-1 font-bold" htmlFor={id}>Album
      <select className={control} id={id} name="albumId" required value={value} onChange={(event) => setValue(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}>
        <option value="" disabled>Choose an album</option>
        {albums.map((album) => <option value={album.id} key={album.id}>{album.title}</option>)}
      </select>
    </label>
    {error && <p id={`${id}-error`} className="text-sm font-semibold text-red-800">{error}</p>}
  </>;
}

const photoCount = (count: number) => `${count} ${count === 1 ? "photo" : "photos"}`;

export function DriveImportForm({ albums }: { albums: AlbumOption[] }) {
  const [progress, setProgress] = useState<{ added: number; left: number; failed: number; stopped?: boolean } | null>(null);

  async function importAll(_: null, form: FormData): Promise<GalleryResult> {
    let added = 0;
    let failed = 0;
    while (true) {
      // A dropped connection rejects the call. Uncaught, it would replace the whole admin page.
      const result = await importDrivePhotos(form).catch(() => ({ ok: false, code: "unavailable" }) as const);
      if (!result.ok) {
        setProgress((current) => current && { ...current, stopped: true });
        return result.code === "unavailable"
          ? { ...result, fieldErrors: { id: "The import stopped. Check your connection, then import the same folder again. Photos already added won’t be repeated." } }
          : result;
      }
      added += result.added;
      failed += result.failed;
      // Never offering a photo twice guarantees the loop ends.
      for (const id of result.tried) form.append("skip", id);
      setProgress({ added, left: result.left, failed });
      if (!result.left) return { ok: true };
    }
  }

  const missed = progress?.failed ? ` ${photoCount(progress.failed)} couldn’t be copied.` : "";
  return <div className="grid gap-4" onSubmit={() => setProgress(null)}>
    <ContentForm action={importAll} submit="Import photos" success={progress?.added ? `Added ${photoCount(progress.added)}.${missed}` : missed.trim() || "This album already has every photo in the folder."} clear>
      {(errors) => <>
        <AlbumSelect albums={albums} error={errors.albumId} />
        <Field name="folder" label="Google Drive folder link" type="url" error={errors.folder} required maxLength={2048} hint="Share the folder as “Anyone with the link” first. Every photo in it becomes public here, so remove any that aren’t approved. If you delete a photo here later, delete it from the folder too, or the next import adds it back." />
      </>}
    </ContentForm>
    {/* Outside the form, because assistive technology may hold back updates inside a busy region. */}
    <p role="status" className="empty:hidden">{progress?.stopped ? `Added ${photoCount(progress.added)} before stopping.`
      : progress?.left ? `Added ${photoCount(progress.added)}, ${progress.left} left. Keep this page open.` : ""}</p>
  </div>;
}

export function GalleryPhotoForm({ albums }: { albums: AlbumOption[] }) {
  const id = useId();
  return <ContentForm action={publishGalleryPhoto} submit="Publish photo" success="Photo published." clear>
    {(errors) => <>
      <AlbumSelect albums={albums} error={errors.albumId} />
      <Field name="altText" label="Photo description" error={errors.altText} required maxLength={160} hint="Describe what’s in the photo for people who can’t see it." />
      <div className="grid gap-1">
        <label className="font-bold" htmlFor={`${id}-file`}>Photo</label>
        <input className={control} id={`${id}-file`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" required aria-invalid={Boolean(errors.photo)} aria-describedby={`${id}-file-help`} />
        <p id={`${id}-file-help`} className={`text-sm ${errors.photo ? "font-semibold text-red-800" : "text-neutral-700"}`}>{errors.photo ?? "JPEG, PNG or WebP, up to 2 MB. Upload only approved photos and remove private location data before publishing."}</p>
      </div>
    </>}
  </ContentForm>;
}

export function DeleteContent({ id, name, kind }: { id: string; name: string; kind: "album" | "photo" }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) return <button className={secondary} type="button" onClick={() => setConfirming(true)}>Delete {kind}</button>;
  const action = { album: deleteGalleryAlbum, photo: removeGalleryPhoto }[kind];
  return (
    <div className="grid gap-3 rounded-xl bg-[var(--pink)] p-4">
      <p><strong>Delete {name}?</strong> {kind === "album" ? " Only empty albums can be deleted." : " It will no longer appear on the public site."}</p>
      <ContentForm action={action} submit="Confirm deletion" success="Deleted.">
        {() => <input type="hidden" name="id" value={id} />}
      </ContentForm>
      <button className={secondary} type="button" onClick={() => setConfirming(false)}>Cancel</button>
    </div>
  );
}
