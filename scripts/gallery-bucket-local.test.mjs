import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";

const migration = new URL("../supabase/migrations/20260831000002_verify_gallery_bucket.sql", import.meta.url);
const database = ["exec", "-i", "supabase_db_gdgoc-site-revamp", "psql", "-X", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"];

function checkMigration(setup, expectedError) {
  assert.notEqual(process.env.NODE_ENV, "production");
  const input = `begin;\n${setup}\n${readFileSync(migration, "utf8")}\nrollback;\n`;
  const run = spawnSync("docker", database, { encoding: "utf8", input, timeout: 15000 });
  assert.ifError(run.error);
  assert.equal(run.status, expectedError ? 3 : 0, run.stderr);
  if (expectedError) assert.match(run.stderr, /Gallery bucket does not match its private configuration/);
}

test("gallery migration accepts the configured bucket and refuses unsafe settings", () => {
  checkMigration("", false);
  for (const settings of ["public = true", "file_size_limit = null", "allowed_mime_types = array['image/png']"]) {
    checkMigration(`update storage.buckets set ${settings} where id = 'gallery-photos';`, true);
  }
  checkMigration("", false);
});
