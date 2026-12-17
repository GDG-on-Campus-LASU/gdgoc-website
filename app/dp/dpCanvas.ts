/**
 * Canvas drawing for the DP generator.
 *
 * Everything renders at EXPORT_SIZE and is scaled down for preview, so what you
 * see is exactly what downloads. No DOM here — just 2D context work.
 */

export const EXPORT_SIZE = 1080;

export interface DpOptions {
  name: string;
  role: string;
  tagline: string;
  accent: string;
  template: TemplateId;
  photo: HTMLImageElement | null;
}

export type TemplateId = 'block' | 'badge' | 'stripe';

export const templates: { id: TemplateId; label: string; hint: string }[] = [
  { id: 'block', label: 'Block', hint: 'Solid accent panel, square photo' },
  { id: 'badge', label: 'Badge', hint: 'Cream card, circular photo' },
  { id: 'stripe', label: 'Stripe', hint: 'Google colour bars, full-bleed photo' },
];

export const accents = [
  { id: 'blue', label: 'Blue', value: '#4285F4' },
  { id: 'red', label: 'Red', value: '#EA4335' },
  { id: 'yellow', label: 'Yellow', value: '#FBBC05' },
  { id: 'green', label: 'Green', value: '#34A853' },
  { id: 'ink', label: 'Ink', value: '#1E1E1E' },
];

const INK = '#1E1E1E';
const CREAM = '#FFFCF4';
const GOOGLE = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];

/** Text colour that stays readable on a given accent. */
function contrastOn(hex: string) {
  const v = hex.replace('#', '');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  // Rec. 709 luma; the Google yellow needs ink, the blue/red/green take white.
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luma > 0.6 ? INK : '#FFFFFF';
}

/** Cover-crop an image into a rect, like CSS object-fit: cover. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** Placeholder when no photo has been uploaded yet. */
function drawPhotoPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.fillStyle = '#EFE7D3';
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = 'rgba(15,15,15,0.35)';
  ctx.lineWidth = w * 0.025;
  ctx.lineCap = 'round';
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) * 0.16;

  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.6, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + r * 1.95, r * 1.65, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}

/** The GDG mark, drawn as four strokes. A simplified stand-in for the
    filled chevrons in components/GDGMark.tsx: stroking is far less code
    on a canvas, and at DP sizes the two read the same. */
function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  const s = width / 100;
  const strokes: [string, number, number, number, number][] = [
    [GOOGLE[0], 18, 28, 46, 46],
    [GOOGLE[1], 18, 28, 46, 10],
    [GOOGLE[2], 82, 28, 54, 46],
    [GOOGLE[3], 82, 28, 54, 10],
  ];
  ctx.save();
  ctx.lineWidth = 15 * s;
  ctx.lineCap = 'round';
  for (const [color, x1, y1, x2, y2] of strokes) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + x1 * s, y + y1 * s);
    ctx.lineTo(x + x2 * s, y + y2 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/** Shrink the font until the text fits, then draw it. */
function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  weight = '700',
  minSize = 24,
) {
  let size = startSize;
  ctx.font = `${weight} ${size}px "Figtree", sans-serif`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 2;
    ctx.font = `${weight} ${size}px "Figtree", sans-serif`;
  }
  return size;
}

/** Hard offset plate behind a rect — the site's double-shade, on canvas. */
function platedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  shade: string,
  offset: number,
) {
  ctx.fillStyle = INK;
  ctx.fillRect(x + offset * 2, y + offset * 2, w, h);
  ctx.fillStyle = shade;
  ctx.fillRect(x + offset, y + offset, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK;
  ctx.lineWidth = EXPORT_SIZE * 0.009;
  ctx.strokeRect(x, y, w, h);
}

/** The watermark every download carries. */
function drawWatermark(ctx: CanvasRenderingContext2D, color: string) {
  const S = EXPORT_SIZE;
  const markWidth = S * 0.095;
  const markHeight = markWidth * 0.56;
  const x = S * 0.5 - markWidth / 2;
  const y = S * 0.858;

  drawMark(ctx, x, y, markWidth);

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${S * 0.027}px "Figtree", sans-serif`;
  ctx.fillText('GDG ON CAMPUS · LASU', S * 0.5, y + markHeight + S * 0.016);
  ctx.textBaseline = 'alphabetic';
}

export function drawDp(ctx: CanvasRenderingContext2D, opts: DpOptions) {
  const S = EXPORT_SIZE;
  const { name, role, tagline, accent, template, photo } = opts;
  const displayName = name.trim() || 'Your Name';
  const displayRole = role.trim();
  const displayTagline = tagline.trim();

  ctx.clearRect(0, 0, S, S);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  if (template === 'block') {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, S, S);

    const pad = S * 0.075;
    const photoSize = S * 0.46;
    const photoX = (S - photoSize) / 2;
    const photoY = S * 0.075;

    // Plate behind the photo.
    ctx.fillStyle = INK;
    ctx.fillRect(photoX + S * 0.018, photoY + S * 0.018, photoSize, photoSize);

    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoSize, photoSize);
    ctx.clip();
    if (photo) drawCover(ctx, photo, photoX, photoY, photoSize, photoSize);
    else drawPhotoPlaceholder(ctx, photoX, photoY, photoSize, photoSize);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = S * 0.009;
    ctx.strokeRect(photoX, photoY, photoSize, photoSize);

    // Name panel.
    const panelY = photoY + photoSize + S * 0.05;
    const panelH = S * 0.155;
    platedRect(ctx, pad, panelY, S - pad * 2, panelH, '#FFFFFF', INK, S * 0.012);

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    const nameSize = fitText(ctx, displayName, S - pad * 2 - S * 0.07, S * 0.072);
    ctx.fillText(displayName, S / 2, panelY + panelH * 0.46 + nameSize * 0.34);

    if (displayRole) {
      ctx.fillStyle = accent === INK ? '#4285F4' : accent;
      const roleSize = fitText(ctx, displayRole.toUpperCase(), S - pad * 2 - S * 0.09, S * 0.034, '700');
      ctx.fillText(displayRole.toUpperCase(), S / 2, panelY + panelH * 0.82 + roleSize * 0.1);
    }

    if (displayTagline) {
      ctx.fillStyle = contrastOn(accent);
      fitText(ctx, displayTagline, S * 0.8, S * 0.032, '500');
      ctx.fillText(displayTagline, S / 2, panelY + panelH + S * 0.06);
    }

    drawWatermark(ctx, contrastOn(accent));
    return;
  }

  if (template === 'badge') {
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, S, S);

    // Accent band behind the photo.
    ctx.fillStyle = accent;
    ctx.fillRect(0, S * 0.115, S, S * 0.3);

    const r = S * 0.2;
    const cx = S / 2;
    const cy = S * 0.33;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (photo) drawCover(ctx, photo, cx - r, cy - r, r * 2, r * 2);
    else drawPhotoPlaceholder(ctx, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = S * 0.011;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    const nameSize = fitText(ctx, displayName, S * 0.84, S * 0.078);
    ctx.fillText(displayName, cx, S * 0.63 + nameSize * 0.1);

    if (displayRole) {
      const label = displayRole.toUpperCase();
      ctx.font = `700 ${S * 0.032}px "Figtree", sans-serif`;
      const tw = ctx.measureText(label).width;
      const chipW = tw + S * 0.07;
      const chipH = S * 0.062;
      const chipX = cx - chipW / 2;
      const chipY = S * 0.665;
      platedRect(ctx, chipX, chipY, chipW, chipH, accent, INK, S * 0.009);
      ctx.fillStyle = contrastOn(accent);
      ctx.font = `700 ${S * 0.032}px "Figtree", sans-serif`;
      ctx.fillText(label, cx, chipY + chipH * 0.68);
    }

    if (displayTagline) {
      ctx.fillStyle = 'rgba(15,15,15,0.7)';
      fitText(ctx, displayTagline, S * 0.78, S * 0.032, '500');
      ctx.fillText(displayTagline, cx, S * 0.785);
    }

    drawWatermark(ctx, INK);
    return;
  }

  // stripe
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, S, S);

  const barH = S * 0.028;
  GOOGLE.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect((S / 4) * i, 0, S / 4, barH);
  });

  const photoTop = barH;
  const photoH = S * 0.6;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, photoTop, S, photoH);
  ctx.clip();
  if (photo) drawCover(ctx, photo, 0, photoTop, S, photoH);
  else drawPhotoPlaceholder(ctx, 0, photoTop, S, photoH);
  ctx.restore();

  // Accent rule under the photo.
  ctx.fillStyle = accent;
  ctx.fillRect(0, photoTop + photoH, S, S * 0.016);

  ctx.textAlign = 'left';
  const pad = S * 0.075;
  ctx.fillStyle = '#FFFFFF';
  const nameSize = fitText(ctx, displayName, S - pad * 2, S * 0.082);
  ctx.fillText(displayName, pad, photoTop + photoH + S * 0.095 + nameSize * 0.1);

  if (displayRole) {
    const label = displayRole.toUpperCase();
    ctx.font = `700 ${S * 0.031}px "Figtree", sans-serif`;
    const tw = ctx.measureText(label).width;
    const chipW = tw + S * 0.062;
    const chipH = S * 0.058;
    const chipY = photoTop + photoH + S * 0.125;
    ctx.fillStyle = accent;
    ctx.fillRect(pad, chipY, chipW, chipH);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.006;
    ctx.strokeRect(pad, chipY, chipW, chipH);
    ctx.fillStyle = contrastOn(accent);
    ctx.font = `700 ${S * 0.031}px "Figtree", sans-serif`;
    ctx.fillText(label, pad + S * 0.031, chipY + chipH * 0.68);

    if (displayTagline) {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = `500 ${S * 0.03}px Inter, sans-serif`;
      ctx.fillText(displayTagline, pad + chipW + S * 0.03, chipY + chipH * 0.66);
    }
  } else if (displayTagline) {
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = `500 ${S * 0.03}px Inter, sans-serif`;
    ctx.fillText(displayTagline, pad, photoTop + photoH + S * 0.16);
  }

  drawWatermark(ctx, '#FFFFFF');
}
