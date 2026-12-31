import { revalidateTag } from "next/cache";
import { hasBearer } from "../../lib/bearer";
import { syncGdgPage } from "../../lib/synced-content";

/** Called daily by the schedule in vercel.json. Vercel sends CRON_SECRET with it. */
export async function GET(request: Request) {
  if (!hasBearer(request, process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const result = await syncGdgPage();
  if (result === "synced") for (const tag of ["synced-gdg_events", "synced-member_count"]) revalidateTag(tag, { expire: 0 });
  return Response.json({ result }, { status: result === "synced" ? 200 : 502 });
}
