import "server-only";

import { timingSafeEqual } from "node:crypto";

/** Whether a request carries this secret as a bearer token. An unset secret refuses everyone. */
export function hasBearer(request: Request, secret: string | undefined) {
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
