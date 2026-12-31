/** A short name and the number of events that person registered for. */
export type Member = [name: string, events: number];
export type Community = { total: number; members: Member[] };

/** Accounts above this are left out: one export held 681 registrations, which looks like a test or organiser account. */
const MOST_EVENTS = 500;
const notNames = new Set(["tech", "dev", "developer", "mr", "mrs", "miss", "dr", "admin", "test", "user", "adex", "lord"]);

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[]];
  let field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ",") { rows.at(-1)!.push(field); field = ""; }
    else if (char === "\n") { rows.at(-1)!.push(field.replace(/\r$/, "")); field = ""; rows.push([]); }
    else field += char;
  }
  rows.at(-1)!.push(field);
  const [header, ...body] = rows.filter((row) => row.length > 1);
  const keys = header.map((key) => key.replace(/^\uFEFF/, "").trim());
  return body.map((row) => Object.fromEntries(keys.map((key, i) => [key, row[i] ?? ""])));
}

/** "ADA grace", "lovelace" becomes "Ada L."; anything that doesn't look like a name becomes null. */
export function shortName(first: string, last: string) {
  const words = first.normalize("NFC").trim().split(/\s+/);
  const word = words[0].toLowerCase();
  if (words.length > 2 || word.length > 18 || !/^[a-zà-ɏ]{2,}(?:['’-][a-zà-ɏ]+)*$/.test(word) || notNames.has(word)) return null;
  const name = word.replace(/(^|['’-])(.)/g, (_, mark, letter) => mark + letter.toUpperCase());
  const initial = last.normalize("NFC").trim().match(/^[A-Za-zÀ-ɏ]/)?.[0].toUpperCase();
  return initial ? `${name} ${initial}.` : name;
}

export function publicMembers(rows: Record<string, string>[], leaveOut: ReadonlySet<string> = new Set()): Member[] {
  return rows.flatMap((row): Member[] => {
    const events = Number(row.events_registered_count);
    if (!(events >= 1 && events <= MOST_EVENTS) || leaveOut.has(row.email.trim().toLowerCase())) return [];
    const name = shortName(row.first_name, row.last_name);
    return name ? [[name, events]] : [];
    // Sorted, so the order says nothing about who joined when.
  }).sort(([a, x], [b, y]) => a.localeCompare(b, "en") || y - x);
}

export const memberColumns = ["first_name", "last_name", "email", "events_registered_count"];

export function leaveOutList(text: string) {
  return new Set(text.split(/[\s,;]+/).map((email) => email.toLowerCase()).filter(Boolean));
}

/** Checks what an admin's browser sent, so nothing but short names and counts can ever be stored. */
export function communityInput(value: unknown): Community | null {
  const { total, members } = (value ?? {}) as Partial<Community>;
  if (!Number.isInteger(total) || !Array.isArray(members) || !members.length || members.length > 20_000 || total! < members.length) return null;
  const valid = members.every((member) => Array.isArray(member) && member.length === 2
    && typeof member[0] === "string" && member[0].length <= 24 && /^[\p{L}'’-]+(?: \p{Lu}\.)?$/u.test(member[0])
    && Number.isInteger(member[1]) && member[1] > 0 && member[1] <= MOST_EVENTS);
  return valid ? { total: total!, members } : null;
}
