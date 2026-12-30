import { type NextRequest, NextResponse } from "next/server";
import { createAdminAuth, isAdminCookie } from "./app/lib/admin-session";
import { recordId } from "./app/lib/content-input";
import { articleExists } from "./app/lib/content-store";
import { galleryAlbumIsPublic } from "./app/lib/gallery-store";

export async function proxy(request: NextRequest) {
  const [area, id] = request.nextUrl.pathname.slice(1).split("/");
  const isSubmission = request.nextUrl.pathname === "/blog/submit";
  if ((area === "blog" && !isSubmission) || area === "gallery") {
    const exists = area === "blog" ? articleExists : galleryAlbumIsPublic;
    // Once a page starts streaming, Next.js cannot turn its status from 200 into 404.
    if (!recordId(id) || await exists(id) === false) {
      return NextResponse.rewrite(new URL("/404", request.url), { status: 404, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.next();
  }

  let response = NextResponse.next();
  if (isSubmission) response.headers.set("Cache-Control", "private, no-store");
  if (!request.cookies.getAll().some(({ name }) => isAdminCookie(name))) return response;

  const auth = createAdminAuth({
    getAll: () => request.cookies.getAll(),
    setAll: (updates, headers) => {
      for (const { name, value } of updates) request.cookies.set(name, value);
      const previous = response;
      response = NextResponse.next({ request });
      for (const cookie of previous.cookies.getAll()) response.cookies.set(cookie);
      for (const { name, value, options } of updates) response.cookies.set(name, value, options);
      for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    },
  });

  // Server Components cannot persist a refreshed session. The DAL still authorizes every write.
  await auth?.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/blog/:id", "/gallery/:id"] };
