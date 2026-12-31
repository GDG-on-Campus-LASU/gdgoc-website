import { portraitMime, recordId } from "../../../lib/content-input";
import { contentStore } from "../../../lib/content-store";
import { previewKey } from "../../../lib/drive";
import { GALLERY_PHOTOS } from "../../../lib/gallery-store";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!recordId(id)) return new Response(null, { status: 404, headers });
  const db = contentStore();
  if (!db) return new Response(null, { status: 503, headers });
  const photo = await db.from("gallery_photos").select("storage_key").eq("id", id).maybeSingle();
  if (photo.error) return new Response(null, { status: 503, headers });
  if (!photo.data) return new Response(null, { status: 404, headers });

  const bucket = db.storage.from(GALLERY_PHOTOS);
  const small = new URL(request.url).searchParams.get("size") === "small" ? previewKey(photo.data.storage_key) : null;
  const preview = small ? await bucket.download(small) : null;
  const image = preview?.data ? preview : await bucket.download(photo.data.storage_key);
  if (image.error) {
    const missing = ["404", "NoSuchKey", "not_found"].includes(image.error.statusCode ?? "");
    return new Response(null, { status: missing ? 404 : 503, headers });
  }
  if (!image.data || !portraitMime(image.data.type)) return new Response(null, { status: 404, headers });
  return new Response(image.data, { headers: { ...headers, "Content-Type": image.data.type } });
}
