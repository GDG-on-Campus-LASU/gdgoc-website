import type { User } from "@supabase/supabase-js";

type GoogleUser = Pick<User, "email" | "email_confirmed_at" | "app_metadata" | "identities">;

export function verifiedGoogleEmail(user: GoogleUser | null) {
  const email = user?.email?.trim().toLowerCase();
  if (!email || !user?.email_confirmed_at || user.app_metadata.provider !== "google") return null;

  const verifiedGoogleIdentity = user.identities?.some((identity) => {
    const details = identity.identity_data;
    return identity.provider === "google" && details?.email_verified === true &&
      typeof details.email === "string" && details.email.trim().toLowerCase() === email;
  });
  return verifiedGoogleIdentity ? email : null;
}

export function adminApproval(user: GoogleUser | null, allowlist: string): "approved" | "unauthenticated" | "forbidden" {
  if (!user) return "unauthenticated";
  const email = verifiedGoogleEmail(user);
  if (!email) return "forbidden";
  return allowlist.split(",").some((address) => address.trim().toLowerCase() === email)
    ? "approved"
    : "forbidden";
}
