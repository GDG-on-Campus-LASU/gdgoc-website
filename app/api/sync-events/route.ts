import { revalidateTag } from "next/cache";
import { hasBearer } from "../../lib/bearer";
import { syncGdgEvents } from "../../lib/synced-content";

/** Called daily by the schedule in vercel.json. Vercel sends CRON_SECRET with it. */
export async function GET(request: Request) {
  if (!hasBearer(request, process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const result = await syncGdgEvents();
  if (result === "synced") revalidateTag("synced-gdg_events", { expire: 0 });
  return Response.json({ result }, { status: result === "synced" ? 200 : 502 });
}
