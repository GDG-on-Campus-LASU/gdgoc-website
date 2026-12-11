import { portraitMime, recordId } from "../../../lib/content-input";
import { contentStore, PORTRAITS } from "../../../lib/content-store";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!recordId(id)) return new Response(null, { status: 404, headers });
  const db = contentStore();
  if (!db) return new Response(null, { status: 503, headers });
  const member = await db.from("team_members").select("portrait_key").eq("id", id).maybeSingle();
  if (member.error) return new Response(null, { status: 503, headers });
  if (!member.data?.portrait_key) return new Response(null, { status: 404, headers });

  const image = await db.storage.from(PORTRAITS).download(member.data.portrait_key);
  if (image.error) {
    const missing = ["404", "NoSuchKey", "not_found"].includes(image.error.statusCode ?? "");
    return new Response(null, { status: missing ? 404 : 503, headers });
  }
  if (!image.data || !portraitMime(image.data.type)) return new Response(null, { status: 404, headers });
  return new Response(image.data, { headers: { ...headers, "Content-Type": image.data.type } });
}
