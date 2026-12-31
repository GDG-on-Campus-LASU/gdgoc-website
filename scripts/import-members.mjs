/**
 * Updates the built-in names for /community, used until an admin uploads a list at /admin:
 *   node scripts/import-members.mjs members.csv [leave-out.txt]
 * leave-out.txt holds one email per line for people who asked not to be shown.
 * Keep both files outside this repository: they hold personal details, and only short names and counts are saved.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { leaveOutList, parseCsv, publicMembers } from "../app/lib/member-names.ts";

const [csv, leaveOut] = process.argv.slice(2);
if (!csv) throw new Error("Usage: node scripts/import-members.mjs members.csv [leave-out.txt]");
const rows = parseCsv(readFileSync(csv, "utf8"));
const members = publicMembers(rows, leaveOutList(leaveOut ? readFileSync(leaveOut, "utf8") : ""));
writeFileSync(new URL("../app/community/members.json", import.meta.url), `${JSON.stringify({ total: rows.length, members })}\n`);
console.log(`${rows.length} members, ${members.length} names saved.`);
