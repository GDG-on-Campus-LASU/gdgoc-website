export type DriveImage = { id: string; thumbnailLink?: string };
type Folder = { id: string; resourceKey: string | null };

/* @info - Every photo has a small copy for the gallery grid, except older ones whose key has no folder. */
export function previewKey(storageKey: string) {
  return /^(?:drive|upload)\//.test(storageKey) ? storageKey.replace("/", "-small/") : null;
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

/** Photos in Drive's own public view of a shared folder. Used when no Google API key is set up. */
export function imagesInFolderPage(html: string): DriveImage[] {
  return html.split('<div class="flip-entry"').slice(1).flatMap((entry) => {
    const id = /^ id="entry-([\w-]+)"/.exec(entry)?.[1];
    const name = /flip-entry-title">([^<]*)</.exec(entry)?.[1] ?? "";
    return id && /\.(?:jpe?g|png|webp|heic|heif)$/i.test(name.trim()) ? [{ id, thumbnailLink: `https://lh3.googleusercontent.com/d/${id}=s1600` }] : [];
  });
}

export async function listSharedImages({ id, resourceKey }: Folder) {
  const query = new URLSearchParams({ id, ...(resourceKey && { resourcekey: resourceKey }) });
  try {
    const response = await fetch(`https://drive.google.com/embeddedfolderview?${query}`, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(20_000) });
    if (response.status === 404 || response.status === 403 || (response.status >= 300 && response.status < 400)) return { status: "not-shared" } as const;
    if (!response.ok) return { status: "unavailable" } as const;
    return { status: "found", images: imagesInFolderPage(await response.text()) } as const;
  } catch {
    return { status: "unavailable" } as const;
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
