import type { User } from "@supabase/supabase-js";

export function adminApproval(
  user: Pick<User, "email" | "email_confirmed_at" | "app_metadata" | "identities"> | null,
  allowlist: string,
): "approved" | "unauthenticated" | "forbidden" {
  if (!user) return "unauthenticated";

  const email = user.email?.trim().toLowerCase();
  if (!email || !user.email_confirmed_at || user.app_metadata.provider !== "google") return "forbidden";

  const verifiedGoogleIdentity = user.identities?.some((identity) => {
    const details = identity.identity_data;
    return identity.provider === "google" && details?.email_verified === true &&
      typeof details.email === "string" && details.email.trim().toLowerCase() === email;
  });
  if (!verifiedGoogleIdentity) return "forbidden";

  return allowlist.split(",").some((address) => address.trim().toLowerCase() === email)
    ? "approved"
    : "forbidden";
}
