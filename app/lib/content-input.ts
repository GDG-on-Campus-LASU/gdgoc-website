export type FieldErrors = Record<string, string>;
export type ContentResult = { ok: true } | { ok: false; code: "unauthenticated" | "forbidden" | "invalid" | "not_found" | "unavailable"; fieldErrors?: FieldErrors };
export type GalleryResult = ContentResult | { ok: false; code: "not_empty"; fieldErrors?: FieldErrors };
type Input<T> = { ok: true; value: T } | { ok: false; fieldErrors: FieldErrors };

function validated<T>(value: T, fieldErrors: FieldErrors): Input<T> {
  return Object.keys(fieldErrors).length ? { ok: false, fieldErrors } : { ok: true, value };
}

function text(form: FormData, name: string, limit: number, errors: FieldErrors, required = false) {
  const entries = form.getAll(name);
  const raw = entries[0];
  const value = typeof raw === "string" ? raw.trim() : "";
  if (entries.length > 1 || (raw !== undefined && typeof raw !== "string")) errors[name] = "Enter one text value.";
  else if (value.length > limit) errors[name] = `Use ${limit.toLocaleString("en-NG")} characters or fewer.`;
  else if (required && !value) errors[name] = "This field is required.";
  return value;
}

function httpsLink(form: FormData, name: string, errors: FieldErrors) {
  const value = text(form, name, 2048, errors);
  if (!value || errors[name]) return null;
  try {
    const url = new URL(value);
    if (/^https:\/\//i.test(value) && url.protocol === "https:" && !url.username && !url.password && url.href.length <= 2048) return url.href;
  } catch {
    // Invalid and unsafe links get the same field error.
  }
  errors[name] = "Enter a full HTTPS link without a username or password.";
  return null;
}

export function recordId(value: unknown): value is string {
  return typeof value === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value);
}

export function memberInput(form: FormData) {
  const errors: FieldErrors = {};
  const year = text(form, "academicYear", 9, errors);
  const start = Number(year.slice(0, 4));
  if (year && (!/^[1-9]\d{3}\/\d{4}$/.test(year) || start + 1 !== Number(year.slice(5)))) {
    errors.academicYear = "Enter two consecutive years, for example 2024/2025, or leave blank for the current team.";
  }
  return validated({
    name: text(form, "name", 120, errors, true),
    role: text(form, "role", 120, errors, true),
    academic_year_start: year ? start : null,
    x_url: httpsLink(form, "x", errors),
    instagram_url: httpsLink(form, "instagram", errors),
    linkedin_url: httpsLink(form, "linkedin", errors),
    github_url: httpsLink(form, "github", errors),
  }, errors);
}

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const portraitSignatures = {
  "image/jpeg": (bytes: Uint8Array) => bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
  "image/png": (bytes: Uint8Array) => [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte),
  "image/webp": (bytes: Uint8Array) => new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP",
};

export function portraitMime(value: string): value is keyof typeof portraitSignatures {
  return Object.hasOwn(portraitSignatures, value);
}

export async function imageProblem(file: File) {
  if (file.size > MAX_IMAGE_BYTES) return "too-large";
  if (!portraitMime(file.type) || !portraitSignatures[file.type](new Uint8Array(await file.slice(0, 12).arrayBuffer()))) return "format";
  return null;
}

export async function portraitInput(form: FormData): Promise<Input<File | "remove" | null>> {
  const values = form.getAll("portrait");
  const file = values[0];
  const remove = form.get("removePortrait") === "on";
  const failure = (portrait: string): Input<never> => ({ ok: false, fieldErrors: { portrait } });
  if (values.length > 1 || (file !== undefined && !(file instanceof File))) return failure("Choose one image file.");
  if (!file || (file.size === 0 && !file.name)) return { ok: true, value: remove ? "remove" : null };
  if (remove) return failure("Choose either a replacement portrait or remove the current portrait.");
  const problem = await imageProblem(file);
  if (problem === "too-large") return failure("The portrait must be 2 MB or smaller.");
  if (problem === "format") return failure("Choose a JPEG, PNG or WebP image.");
  return { ok: true, value: file };
}

export function galleryAlbumInput(form: FormData) {
  const errors: FieldErrors = {};
  return validated({ title: text(form, "title", 120, errors, true) }, errors);
}

export async function galleryPhotoInput(form: FormData): Promise<Input<{ albumId: string; altText: string; photo: File }>> {
  const errors: FieldErrors = {};
  const albumId = text(form, "albumId", 36, errors, true);
  if (!recordId(albumId)) errors.albumId = "Choose an album.";
  const altText = text(form, "altText", 160, errors, true);
  const [photo, ...extra] = form.getAll("photo");
  if (!(photo instanceof File) || !photo.size || extra.length) {
    errors.photo = "Choose one photo.";
    return { ok: false, fieldErrors: errors };
  }
  const problem = await imageProblem(photo);
  if (problem === "too-large") errors.photo = "The photo must be 2 MB or smaller.";
  if (problem === "format") errors.photo = "Choose a JPEG, PNG or WebP image.";
  return validated({ albumId, altText, photo }, errors);
}

export function driveImportInput(form: FormData) {
  const errors: FieldErrors = {};
  const albumId = text(form, "albumId", 36, errors, true);
  if (!recordId(albumId)) errors.albumId = "Choose an album.";
  const folder = text(form, "folder", 2048, errors, true);
  const skip = form.getAll("skip").filter((id) => typeof id === "string");
  return validated({ albumId, folder, skip }, errors);
}

const LAGOS = "Africa/Lagos";
const localParts = new Intl.DateTimeFormat("sv-SE", { timeZone: LAGOS, dateStyle: "short", timeStyle: "short" });

export function eventInput(form: FormData) {
  const errors: FieldErrors = {};
  const start = text(form, "startsAt", 16, errors, true);
  const time = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start) ? Date.parse(`${start}:00+01:00`) : NaN;
  const valid = Number.isFinite(time) && localParts.format(time).replace(" ", "T") === start;
  if (!valid) errors.startsAt = "Enter a valid date and time in Lagos.";
  return validated({
    title: text(form, "title", 160, errors, true),
    starts_at: valid ? new Date(time).toISOString() : "",
    description: text(form, "description", 2000, errors) || null,
    registration_url: httpsLink(form, "registrationUrl", errors),
  }, errors);
}

export function eventWindow<T extends { id: string; startsAt: string }>(events: readonly T[], now: number) {
  const ordered = events.map((event) => ({ event, time: Date.parse(event.startsAt) }))
    .sort((a, b) => a.time - b.time || a.event.id.localeCompare(b.event.id));
  return {
    upcoming: ordered.filter(({ time }) => time >= now).map(({ event }) => event),
    past: ordered.filter(({ time }) => time < now).reverse().map(({ event }) => event),
  };
}

export function conductInput(form: FormData) {
  const errors: FieldErrors = {};
  return validated({ body: text(form, "body", 30_000, errors, true) }, errors);
}

export type ConductBlock = { type: "text"; value: string } | { type: "list"; items: string[] };

function conductBlocks(lines: string[]) {
  const blocks: ConductBlock[] = [];
  let paragraphOpen = false;
  for (const line of lines) {
    const last = blocks.at(-1);
    const item = /^\s*-[ \t]+(\S.*)$/.exec(line)?.[1].trimEnd();
    if (item) {
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
    } else if (line.trim()) {
      if (paragraphOpen && last?.type === "text") last.value += `\n${line}`;
      else blocks.push({ type: "text", value: line });
    }
    paragraphOpen = !item && Boolean(line.trim());
  }
  return blocks;
}

export function conductSections(body: string) {
  const [intro, ...rest] = `\n${body}`.split(/\r?\n##[ \t]+(?=\S)/);
  return {
    intro: conductBlocks(intro.split(/\r?\n/)),
    sections: rest.map((part) => {
      const [heading, ...lines] = part.split(/\r?\n/);
      return { heading: heading.trim(), blocks: conductBlocks(lines) };
    }),
  };
}

export function articleInput(form: FormData) {
  const errors: FieldErrors = {};
  return validated({
    title: text(form, "title", 160, errors, true),
    author_name: text(form, "authorName", 120, errors, true),
    body: text(form, "body", 30_000, errors, true),
  }, errors);
}
