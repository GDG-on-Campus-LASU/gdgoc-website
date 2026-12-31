export type DriveImage = { id: string; thumbnailLink?: string };
type Folder = { id: string; resourceKey: string | null };

/* @info - Imported photos have a small copy for the gallery grid. Photos uploaded one at a time do not. */
export function previewKey(storageKey: string) {
  return storageKey.startsWith("drive/") ? storageKey.replace("drive/", "drive-small/") : null;
}

export function driveFolder(link: string): Folder | null {
  try {
    const url = new URL(link.trim());
    if (url.protocol !== "https:" || url.hostname !== "drive.google.com") return null;
    const id = /\/folders\/([\w-]+)/.exec(url.pathname)?.[1] ?? (url.pathname === "/open" ? url.searchParams.get("id") : null);
    const resourceKey = url.searchParams.get("resourcekey");
    if (!id || !/^[\w-]{10,200}$/.test(id) || (resourceKey && !/^[\w-]{1,100}$/.test(resourceKey))) return null;
    return { id, resourceKey };
  } catch {
    return null;
  }
}

// shortcut: one page holds 1,000 photos; follow nextPageToken if the chapter needs larger folders.
export async function listDriveImages({ id, resourceKey }: Folder, key: string) {
  const query = new URLSearchParams({
    q: `'${id}' in parents and mimeType contains 'image/' and trashed = false`,
    fields: "nextPageToken,files(id,thumbnailLink)",
    orderBy: "name_natural",
    pageSize: "1000",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });
  try {
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?${query}`, {
      headers: { "X-Goog-Api-Key": key, ...(resourceKey && { "X-Goog-Drive-Resource-Keys": `${id}/${resourceKey}` }) },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status === 404) return { status: "not-shared" } as const;
    if (!response.ok) {
      console.warn(`Google Drive listing failed with status ${response.status}.`);
      if ([400, 401, 403].includes(response.status)) return { status: "refused" } as const;
      return { status: "unavailable" } as const;
    }
    const { files = [], nextPageToken } = await response.json() as { files?: DriveImage[]; nextPageToken?: string };
    if (nextPageToken) return { status: "too-many" } as const;
    return { status: "found", images: files.filter((file) => /^[\w-]+$/.test(file.id)) } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}

/* @info - Drive's own resized copy avoids handling full camera files. The size suffix is a Google image-server convention, not a documented Drive option. */
export async function downloadDriveImage({ id, thumbnailLink }: DriveImage, size: number) {
  try {
    const url = new URL(thumbnailLink ?? "");
    if (url.protocol !== "https:" || !url.hostname.endsWith(".googleusercontent.com") || !/=s\d+$/.test(url.href)) return null;
    const response = await fetch(url.href.replace(/=s\d+$/, `=s${size}`), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20_000) });
    if (!response.ok) return null;
    return new File([await response.arrayBuffer()], id, { type: response.headers.get("content-type")?.split(";")[0] ?? "" });
  } catch {
    return null;
  }
}
