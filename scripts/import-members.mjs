/**
 * Turns a member export from the GDG community platform into the short names on /community:
 *   node scripts/import-members.mjs members.csv [leave-out.txt]
 * leave-out.txt holds one email per line for people who asked not to be shown.
 * Keep both files outside this repository: they hold personal details, and only short names and counts are saved.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Accounts above this are left out: one export held 681 registrations, which looks like a test or organiser account. */
const MOST_EVENTS = 500;
const notNames = new Set(["tech", "dev", "developer", "mr", "mrs", "miss", "dr", "admin", "test", "user", "adex", "lord"]);

export function parseCsv(text) {
  const rows = [[]];
  let field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ",") { rows.at(-1).push(field); field = ""; }
    else if (char === "\n") { rows.at(-1).push(field.replace(/\r$/, "")); field = ""; rows.push([]); }
    else field += char;
  }
  rows.at(-1).push(field);
  const [header, ...body] = rows.filter((row) => row.length > 1);
  const keys = header.map((key) => key.replace(/^\uFEFF/, "").trim());
  return body.map((row) => Object.fromEntries(keys.map((key, i) => [key, row[i] ?? ""])));
}

/** "ADA grace", "lovelace" becomes "Ada L."; anything that doesn't look like a name becomes null. */
export function shortName(first, last) {
  const words = first.normalize("NFC").trim().split(/\s+/);
  const word = words[0].toLowerCase();
  if (words.length > 2 || word.length > 18 || !/^[a-zà-ɏ]{2,}(?:['’-][a-zà-ɏ]+)*$/.test(word) || notNames.has(word)) return null;
  const name = word.replace(/(^|['’-])(.)/g, (_, mark, letter) => mark + letter.toUpperCase());
  const initial = last.normalize("NFC").trim().match(/^[A-Za-zÀ-ɏ]/)?.[0].toUpperCase();
  return initial ? `${name} ${initial}.` : name;
}

export function publicMembers(rows, leaveOut = new Set()) {
  return rows.flatMap((row) => {
    const events = Number(row.events_registered_count);
    if (!(events >= 1 && events <= MOST_EVENTS) || leaveOut.has(row.email.trim().toLowerCase())) return [];
    const name = shortName(row.first_name, row.last_name);
    return name ? [[name, events]] : [];
    // Sorted, so the order says nothing about who joined when.
  }).sort(([a, x], [b, y]) => a.localeCompare(b, "en") || y - x);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [csv, leaveOut] = process.argv.slice(2);
  if (!csv) throw new Error("Usage: node scripts/import-members.mjs members.csv [leave-out.txt]");
  const rows = parseCsv(readFileSync(csv, "utf8"));
  const emails = leaveOut ? readFileSync(leaveOut, "utf8").split(/\r?\n/).map((line) => line.trim().toLowerCase()).filter(Boolean) : [];
  const members = publicMembers(rows, new Set(emails));
  writeFileSync(new URL("../app/community/members.json", import.meta.url), `${JSON.stringify({ total: rows.length, members })}\n`);
  console.log(`${rows.length} members, ${members.length} names saved.`);
}
