/** Longest edge of a stored picture, in pixels. */
const MAX_EDGE = 1600;
/** The chapter API's host refuses requests over 4.5 MB before they reach it. */
const MAX_BYTES = 4_000_000;

/**
 * Makes a picture from someone's device ready to publish. It is always redrawn, even when small, because phone photos
 * carry the place they were taken. Throws a message worth showing when it can't be used.
 */
export async function preparePicture(file: File): Promise<File> {
  if (file.type === 'image/gif') {
    // Redrawing would stop an animation, and GIFs hold no location.
    if (file.size > MAX_BYTES) throw new Error('That GIF is too large. Use one under 4 MB.');
    return file;
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('This browser can’t open that picture. Save it as a JPEG or PNG, then try again.');
  });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (context) {
    // JPEG has no transparency, and see-through areas would turn black.
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close();
  const blob = context && await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob || blob.size > MAX_BYTES) throw new Error('That picture couldn’t be prepared. Try a smaller one.');
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'picture'}.jpg`, { type: 'image/jpeg' });
}
