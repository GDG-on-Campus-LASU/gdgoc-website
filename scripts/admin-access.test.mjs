import assert from "node:assert/strict";
import test from "node:test";
import { adminApproval } from "../app/lib/admin-approval.ts";

const googleUser = {
  email: "organizer@example.com",
  email_confirmed_at: "2026-01-01T00:00:00Z",
  app_metadata: { provider: "google" },
  identities: [{ provider: "google", identity_data: { email: "organizer@example.com", email_verified: true } }],
};

test("admits only an exact approved Google address, ignoring case and surrounding spaces", () => {
  assert.equal(adminApproval(googleUser, " student@example.com, ORGANIZER@example.com "), "approved");
  assert.equal(adminApproval(googleUser, "example.com, other-organizer@example.com"), "forbidden");
});

test("rejects missing sessions and changed allowlists on the next authorization check", () => {
  assert.equal(adminApproval(null, "organizer@example.com"), "unauthenticated");
  assert.equal(adminApproval(googleUser, ""), "forbidden");
  assert.equal(adminApproval(googleUser, "other@example.com"), "forbidden");
});

test("requires a confirmed address and a verified matching Google identity", () => {
  const approved = "organizer@example.com";
  assert.equal(adminApproval({ ...googleUser, email_confirmed_at: undefined }, approved), "forbidden");
  assert.equal(adminApproval({ ...googleUser, app_metadata: { provider: "email" } }, approved), "forbidden");
  assert.equal(adminApproval({ ...googleUser, identities: [] }, approved), "forbidden");
  assert.equal(adminApproval({ ...googleUser, identities: [{ provider: "google", identity_data: { email: approved, email_verified: false } }] }, approved), "forbidden");
  assert.equal(adminApproval({ ...googleUser, identities: [{ provider: "google", identity_data: { email: "other@example.com", email_verified: true } }] }, approved), "forbidden");
});
