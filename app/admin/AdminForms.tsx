"use client";

import { useActionState, useId, useState, type ReactNode } from "react";
import type { GalleryResult, FieldErrors } from "../lib/content-input";
import { leaveOutList, memberColumns, parseCsv, publicMembers } from "../lib/member-names";
import { saveCodeOfConduct } from "./content-actions";
import { deleteGalleryAlbum, importDrivePhotos, openGalleryAlbum, publishGalleryPhoto, removeGalleryPhoto } from "./gallery-actions";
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

function Field({ name, label, error, initial = "", type = "text", required, maxLength, multiline, hint, choices }: {
  name: string; label: string; error?: string; initial?: string; type?: string; required?: boolean; maxLength?: number; multiline?: boolean; hint?: string; choices?: string[];
}) {
  const id = useId();
  const [value, setValue] = useState(initial);
  const common = { id, name, value, required, maxLength, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? `${id}-help` : undefined, className: control };
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">{label}</label>
      {multiline ? <textarea {...common} rows={name === "body" ? 10 : 4} onChange={(event) => setValue(event.target.value)} />
        : <input {...common} type={type} list={choices && `${id}-choices`} onChange={(event) => setValue(event.target.value)} />}
      {choices && <datalist id={`${id}-choices`}>{choices.map((choice) => <option key={choice} value={choice} />)}</datalist>}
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

const photoCount = (count: number) => `${count} ${count === 1 ? "photo" : "photos"}`;

/** Redrawing the photo makes it small enough to send and leaves out hidden details such as where it was taken. */
async function resized(image: ImageBitmap, longest: number) {
  const scale = Math.min(1, longest / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  for (const quality of [.85, .65, .45]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size < 1_900_000) return new File([blob], "photo.jpg", { type: "image/jpeg" });
  }
  return null;
}

type Progress = { added: number; left: number; failed: number; stopped?: boolean };
const stopped = { ok: false, code: "unavailable", fieldErrors: { id: "This stopped before finishing. Check your connection, then add the same photos again. Ones already added won’t be repeated." } } as const;

export function EventPhotosForm({ albums }: { albums: string[] }) {
  const id = useId();
  const [progress, setProgress] = useState<Progress | null>(null);

  // A dropped connection rejects a call. Uncaught, it would replace the whole admin page.
  const lost = () => ({ ok: false, code: "unavailable" }) as const;

  async function add(_: null, form: FormData): Promise<GalleryResult> {
    const files = form.getAll("photos").filter((file): file is File => file instanceof File && file.size > 0);
    const folder = String(form.get("folder") ?? "").trim();
    const title = String(form.get("title") ?? "").trim();
    if (!files.length && !folder) return { ok: false, code: "invalid", fieldErrors: { folder: "Paste a Google Drive folder link, or choose photos below." } };
    const name = new FormData();
    name.set("title", title);
    const album = await openGalleryAlbum(name).catch(lost);
    if (!album.ok) return album;

    let added = 0;
    let failed = 0;
    const stop = (result: Exclude<GalleryResult, { ok: true }>) => {
      setProgress((current) => current && { ...current, stopped: true });
      return result.code === "unavailable" ? stopped : result;
    };
    if (folder) {
      const drive = new FormData();
      drive.set("albumId", album.id);
      drive.set("folder", folder);
      while (true) {
        const result = await importDrivePhotos(drive).catch(lost);
        if (!result.ok) return stop(result);
        added += result.added;
        failed += result.failed;
        // Never offering a photo twice guarantees the loop ends.
        for (const tried of result.tried) drive.append("skip", tried);
        setProgress({ added, left: result.left + files.length, failed });
        if (!result.left) break;
      }
    }
    for (const [index, file] of files.entries()) {
      const image = await createImageBitmap(file).catch(() => null);
      const [photo, small] = image ? [await resized(image, 1600), await resized(image, 480)] : [];
      image?.close();
      if (photo) {
        const upload = new FormData();
        upload.set("albumId", album.id);
        upload.set("altText", `${title}, uploaded photo ${index + 1}`);
        upload.set("photo", photo);
        if (small) upload.set("small", small);
        const result = await publishGalleryPhoto(null, upload).catch(lost);
        if (result.ok) added += 1;
        else if (result.code === "invalid") failed += 1;
        else return stop(result);
      } else failed += 1;
      setProgress({ added, left: files.length - index - 1, failed });
    }
    return { ok: true };
  }

  const missed = progress?.failed ? ` ${photoCount(progress.failed)} couldn’t be read, so save ${progress.failed === 1 ? "it" : "them"} as JPEG and try again.` : "";
  return <div className="grid gap-4" onSubmit={() => setProgress(null)}>
    <ContentForm action={add} submit="Add photos" success={progress?.added ? `Added ${photoCount(progress.added)}. They’re in the gallery now.${missed}` : missed.trim() || "This album already has every photo in the folder."} clear>
      {(errors) => <>
        <Field name="title" label="Event name" error={errors.title} required maxLength={120} choices={albums} hint="This becomes the album name. Use an existing name to add more photos to that album." />
        <Field name="folder" label="Google Drive folder link" type="url" error={errors.folder} maxLength={2048} hint="Share the folder as “Anyone with the link” first. Photos inside other folders aren’t included. If you later delete a photo here, delete it from the folder too, or the next import adds it back." />
        <div className="grid gap-1">
          <label className="font-bold" htmlFor={`${id}-files`}>Or choose photos from this device</label>
          <input className={control} id={`${id}-files`} name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-describedby={`${id}-files-help`} />
          <p id={`${id}-files-help`} className="text-sm text-neutral-700">Choose as many as you like. Large photos are made smaller for you. Everything you add is public, so leave out any that aren’t approved.</p>
        </div>
      </>}
    </ContentForm>
    {/* Outside the form, because assistive technology may hold back updates inside a busy region. */}
    <p role="status" className="empty:hidden">{progress?.stopped ? `Added ${photoCount(progress.added)} before stopping.`
      : progress?.left ? `Added ${photoCount(progress.added)}, ${progress.left} left. Keep this page open.` : ""}</p>
  </div>;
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
