/**
 * Canvas drawing for the DP generator.
 *
 * Everything renders at EXPORT_SIZE and is scaled down for preview, so what you
 * see is exactly what downloads. No DOM here: just 2D context work.
 *
 * Display pictures are almost always cropped to a circle (WhatsApp, Instagram,
 * X, Slack…), so every template keeps its important content inside the circle
 * inscribed in the square. Corners are decoration only.
 */

export const EXPORT_SIZE = 1080;

export type TemplateId = 'block' | 'badge' | 'full';

export interface DpOptions {
  name: string;
  role: string;
  tagline: string;
  accent: string;
  template: TemplateId;
  photo: HTMLImageElement | null;
  /** 1 fills the frame exactly; larger zooms in. */
  photoZoom: number;
  /** Photo offset as a share of the canvas width. Clamped so the frame never shows a gap. */
  photoPanX: number;
  photoPanY: number;
  /** CSS font-family list for the page's body font, read from the DOM. */
  fontFamily: string;
}

export const templates: { id: TemplateId; label: string }[] = [
  { id: 'block', label: 'Poster' },
  { id: 'badge', label: 'Badge' },
  { id: 'full', label: 'Full bleed' },
];

export const accents = [
  { id: 'blue', label: 'Blue', value: '#4285F4' },
  { id: 'red', label: 'Red', value: '#EA4335' },
  { id: 'yellow', label: 'Yellow', value: '#FBBC05' },
  { id: 'green', label: 'Green', value: '#34A853' },
  { id: 'paper', label: 'Paper', value: '#FFE7A5' },
  { id: 'ink', label: 'Ink', value: '#1E1E1E' },
];

const INK = '#1E1E1E';
const CREAM = '#FFFCF4';
const SUN = '#FFD427';
const WHITE = '#FFFFFF';
const GOOGLE = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];
const S = EXPORT_SIZE;
const STROKE = S * 0.0075;

/** Weight + size + the page's own typeface, so the canvas matches the site. */
let fontFamily = '"Figtree", sans-serif';
const font = (weight: number | string, size: number) => `${weight} ${size}px ${fontFamily}`;

/** Text colour that stays readable on a given accent. */
function contrastOn(hex: string) {
  const v = hex.replace('#', '');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luma > 0.6 ? INK : WHITE;
}

/** The offset plate under a card: ink, except on ink, where it goes sun. */
const shadeFor = (accent: string) => (accent === INK ? SUN : INK);

type Radii = number | number[];

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: Radii,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, typeof r === 'number' ? Math.min(r, w / 2, h / 2) : r);
}

/** Rounded plate with a hard offset shadow and an ink outline. */
function plate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  offset: number,
  shade = INK,
) {
  if (offset > 0) {
    ctx.fillStyle = shade;
    roundRectPath(ctx, x + offset, y + offset, w, h, r);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = STROKE;
  ctx.stroke();
}

/**
 * Cover-crop an image into a rect, like object-fit: cover, with zoom and pan.
 * Pan is clamped so the photo always covers the frame.
 */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom: number,
  panX: number,
  panY: number,
) {
  const scale = Math.max(w / img.width, h / img.height) * Math.max(1, zoom);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  const ox = clamp((w - dw) / 2 + panX * S, w - dw, 0);
  // Faces sit in the upper part of a portrait, so when the frame is shorter
  // than the photo, rest the crop a third of the way down rather than centred.
  const oy = clamp((h - dh) * 0.3 + panY * S, h - dh, 0);
  ctx.drawImage(img, x + ox, y + oy, dw, dh);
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

  ctx.strokeStyle = 'rgba(30,30,30,0.35)';
  ctx.lineWidth = Math.min(w, h) * 0.025;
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

/** Fill a rect (already set as the clip) with the photo or the placeholder. */
function drawPhoto(
  ctx: CanvasRenderingContext2D,
  o: DpOptions,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (o.photo) drawCover(ctx, o.photo, x, y, w, h, o.photoZoom, o.photoPanX, o.photoPanY);
  else drawPhotoPlaceholder(ctx, x, y, w, h);
}

/* The real GDG mark: the same four filled chevrons as components/GDGMark.tsx,
   in its 160 x 88 artwork space, outlined in ink. */
const MARK_PATHS: [string, string][] = [
  ['#ea4335', 'M8 32 46 6a15 15 0 0 1 17 25L25 57Z'],
  ['#4285f4', 'M25 31 64 58a15 15 0 0 1-17 25L8 56a15 15 0 0 1 17-25Z'],
  ['#f9ab00', 'm152 55-39 28a15 15 0 0 1-17-25l39-27Z'],
  ['#34a853', 'm113 6 39 27a15 15 0 0 1-17 25L96 31a15 15 0 0 1 17-25Z'],
];

function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 160, width / 160);
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  for (const [fill, d] of MARK_PATHS) {
    const path = new Path2D(d);
    ctx.fillStyle = fill;
    ctx.fill(path);
    ctx.stroke(path);
  }
  ctx.restore();
}

/** Shrink the font until the text fits, then leave it set on the context. */
function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  weight: number | string = 800,
  minSize = 24,
) {
  let size = startSize;
  ctx.font = font(weight, size);
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 2;
    ctx.font = font(weight, size);
  }
  return size;
}

/** A role chip: rounded pill. Returns its size. */
function drawChip(
  ctx: CanvasRenderingContext2D,
  label: string,
  centreX: number,
  y: number,
  size: number,
  fill: string,
) {
  ctx.font = font(800, size);
  const w = ctx.measureText(label).width + S * 0.07;
  const h = size * 1.95;
  const x = centreX - w / 2;
  plate(ctx, x, y, w, h, h / 2, fill, S * 0.007, shadeFor(fill));
  ctx.fillStyle = contrastOn(fill);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + size * 0.04);
  ctx.textBaseline = 'alphabetic';
  return { w, h };
}

/** Text laid along the top of a circle, centred on 12 o'clock. */
function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  size: number,
  color: string,
) {
  ctx.font = font(800, size);
  const chars = [...text];
  const spacing = size * 0.16;
  const widths = chars.map((c) => ctx.measureText(c).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  let angle = -Math.PI / 2 - total / radius / 2;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  chars.forEach((c, i) => {
    const a = angle + widths[i] / radius / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(c, 0, 0);
    ctx.restore();
    angle += widths[i] / radius;
  });
}

/** A ring in the four Google colours, on an ink underlay so it reads as a sticker. */
function googleRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, width: number) {
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + STROKE * 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  const gap = 0.045;
  ctx.lineWidth = width;
  GOOGLE.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      r,
      (i * Math.PI) / 2 - Math.PI / 2 + gap,
      ((i + 1) * Math.PI) / 2 - Math.PI / 2 - gap,
    );
    ctx.stroke();
  });
  ctx.restore();
}

/** Dot grid, for texture on flat colour. */
function dotGrid(
  ctx: CanvasRenderingContext2D,
  color: string,
  gap: number,
  radius: number,
) {
  ctx.fillStyle = color;
  for (let y = gap / 2; y < S; y += gap) {
    for (let x = gap / 2; x < S; x += gap) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

type Shape = 'circle' | 'square' | 'triangle' | 'pill';

/** A flat outlined doodle shape. */
function doodle(
  ctx: CanvasRenderingContext2D,
  shape: Shape,
  cx: number,
  cy: number,
  size: number,
  rotation: number,
  fill: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = STROKE;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  } else if (shape === 'square') {
    ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.22);
  } else if (shape === 'pill') {
    ctx.roundRect(-size * 0.8, -size * 0.3, size * 1.6, size * 0.6, size * 0.3);
  } else {
    ctx.moveTo(0, -size * 0.55);
    ctx.lineTo(size * 0.55, size * 0.4);
    ctx.lineTo(-size * 0.55, size * 0.4);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** The watermark every download carries: GDG mark + chapter name in a pill. */
function drawWatermarkPill(
  ctx: CanvasRenderingContext2D,
  centreY: number,
  fill: string,
  textColor: string,
) {
  const label = 'GDG ON CAMPUS · LASU';
  const h = S * 0.06;
  const markW = S * 0.066;
  const markH = markW * 0.55;
  const size = S * 0.0245;

  ctx.font = font(800, size);
  const textW = ctx.measureText(label).width;
  const w = markW + textW + S * 0.075;
  const x = (S - w) / 2;
  const y = centreY - h / 2;

  plate(ctx, x, y, w, h, h / 2, fill, S * 0.007);
  drawMark(ctx, x + S * 0.022, centreY - markH / 2, markW);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + S * 0.022 + markW + S * 0.014, centreY + size * 0.04);
  ctx.textBaseline = 'alphabetic';
}

export function drawDp(ctx: CanvasRenderingContext2D, opts: DpOptions) {
  const { name, role, tagline, accent, template } = opts;
  const displayName = name.trim() || 'Your Name';
  const label = role.trim().toUpperCase();
  const displayTagline = tagline.trim();
  const shade = shadeFor(accent);
  const onAccent = contrastOn(accent);
  const chipFill = accent === INK ? SUN : accent;

  fontFamily = opts.fontFamily || fontFamily;

  ctx.clearRect(0, 0, S, S);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';

  /* ───────────── Poster: arch photo on a doodle field ───────────── */
  if (template === 'block') {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, S, S);
    dotGrid(ctx, onAccent === INK ? 'rgba(30,30,30,0.13)' : 'rgba(255,255,255,0.2)', S * 0.05, S * 0.0045);

    // Doodles around the photo. A shape matching the background goes white.
    const tone = (c: string) => (c.toLowerCase() === accent.toLowerCase() ? WHITE : c);
    doodle(ctx, 'circle', S * 0.115, S * 0.27, S * 0.1, 0, tone('#EA4335'));
    doodle(ctx, 'square', S * 0.885, S * 0.4, S * 0.09, 0.28, tone('#FBBC05'));
    doodle(ctx, 'triangle', S * 0.125, S * 0.5, S * 0.1, -0.25, tone('#34A853'));
    doodle(ctx, 'pill', S * 0.86, S * 0.16, S * 0.075, -0.5, tone('#4285F4'));

    const photoW = S * 0.56;
    const photoX = (S - photoW) / 2;
    const photoY = S * 0.085;
    const photoH = S * 0.555;
    const arch = [photoW / 2, photoW / 2, S * 0.04, S * 0.04];

    ctx.fillStyle = shade;
    roundRectPath(ctx, photoX + S * 0.016, photoY + S * 0.016, photoW, photoH, arch);
    ctx.fill();

    ctx.save();
    roundRectPath(ctx, photoX, photoY, photoW, photoH, arch);
    ctx.clip();
    drawPhoto(ctx, opts, photoX, photoY, photoW, photoH);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = STROKE;
    roundRectPath(ctx, photoX, photoY, photoW, photoH, arch);
    ctx.stroke();

    // Name card overlaps the photo's foot; the role chip straddles its bottom edge.
    const panelW = S * 0.76;
    const panelX = (S - panelW) / 2;
    const panelY = S * 0.595;
    const panelH = label ? S * 0.17 : S * 0.14;
    plate(ctx, panelX, panelY, panelW, panelH, S * 0.045, WHITE, S * 0.012, shade);

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    const nameSize = fitText(ctx, displayName, panelW - S * 0.08, S * 0.07);
    const nameBase = panelY + (label ? panelH * 0.46 : panelH * 0.52) + nameSize * 0.32;
    ctx.fillText(displayName, S / 2, nameBase);

    let below = panelY + panelH;
    if (label) {
      const chip = drawChip(ctx, label, S / 2, panelY + panelH - S * 0.029, S * 0.03, chipFill);
      below = panelY + panelH - S * 0.029 + chip.h;
    }

    if (displayTagline) {
      ctx.fillStyle = onAccent;
      ctx.textAlign = 'center';
      fitText(ctx, displayTagline, S * 0.7, S * 0.032, 700);
      ctx.fillText(displayTagline, S / 2, below + S * 0.05);
    }

    drawWatermarkPill(ctx, S * 0.925, WHITE, INK);
    return;
  }

  /* ───────────── Badge: round photo, ringed, on a disc ───────────── */
  if (template === 'badge') {
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, S, S);
    dotGrid(ctx, 'rgba(30,30,30,0.09)', S * 0.05, S * 0.004);

    const cx = S / 2;
    const discR = S * 0.485;
    const discCy = S / 2;

    // Disc, with a hard offset shadow.
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(cx + S * 0.012, discCy + S * 0.012, discR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, discCy, discR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = STROKE * 1.2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, discCy, discR, 0, Math.PI * 2);
    ctx.clip();
    dotGrid(ctx, onAccent === INK ? 'rgba(30,30,30,0.13)' : 'rgba(255,255,255,0.2)', S * 0.05, S * 0.0045);
    ctx.restore();

    const photoCy = S * 0.395;
    const photoR = S * 0.2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, photoCy, photoR, 0, Math.PI * 2);
    ctx.clip();
    drawPhoto(ctx, opts, cx - photoR, photoCy - photoR, photoR * 2, photoR * 2);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = STROKE * 1.2;
    ctx.beginPath();
    ctx.arc(cx, photoCy, photoR, 0, Math.PI * 2);
    ctx.stroke();

    googleRing(ctx, cx, photoCy, photoR + S * 0.032, S * 0.02);
    arcText(ctx, 'GDG ON CAMPUS · LASU', cx, photoCy, photoR + S * 0.085, S * 0.03, onAccent);

    // The mark as a round sticker on the ring.
    const stickerX = cx + Math.cos(Math.PI * 0.27) * (photoR + S * 0.032);
    const stickerY = photoCy + Math.sin(Math.PI * 0.27) * (photoR + S * 0.032);
    ctx.save();
    ctx.translate(stickerX, stickerY);
    ctx.rotate(0.2);
    ctx.fillStyle = WHITE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = STROKE;
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.062, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawMark(ctx, -S * 0.04, -S * 0.022, S * 0.08);
    ctx.restore();

    const panelW = S * 0.64;
    const panelX = (S - panelW) / 2;
    const panelY = S * 0.65;
    const panelH = label ? S * 0.15 : S * 0.125;
    plate(ctx, panelX, panelY, panelW, panelH, S * 0.045, WHITE, S * 0.012, shade);

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    const nameSize = fitText(ctx, displayName, panelW - S * 0.07, S * 0.066);
    const nameBase = panelY + (label ? panelH * 0.46 : panelH * 0.52) + nameSize * 0.32;
    ctx.fillText(displayName, cx, nameBase);

    let below = panelY + panelH;
    if (label) {
      const chip = drawChip(ctx, label, cx, panelY + panelH - S * 0.027, S * 0.027, chipFill);
      below = panelY + panelH - S * 0.027 + chip.h;
    }

    if (displayTagline) {
      ctx.fillStyle = onAccent;
      ctx.textAlign = 'center';
      fitText(ctx, displayTagline, S * 0.5, S * 0.03, 700);
      ctx.fillText(displayTagline, cx, below + S * 0.047);
    }
    return;
  }

  /* ───────────── Full bleed: photo edge to edge, name on a fade ───────────── */
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, S, S);
  drawPhoto(ctx, opts, 0, 0, S, S);

  const fade = ctx.createLinearGradient(0, S * 0.42, 0, S);
  fade.addColorStop(0, 'rgba(30,30,30,0)');
  fade.addColorStop(0.55, 'rgba(30,30,30,0.78)');
  fade.addColorStop(1, 'rgba(30,30,30,0.95)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, S * 0.42, S, S * 0.58);

  googleRing(ctx, S / 2, S / 2, S * 0.485, S * 0.016);

  ctx.fillStyle = WHITE;
  ctx.textAlign = 'center';
  const nameSize = fitText(ctx, displayName, S * 0.7, S * 0.088);
  const nameBase = S * 0.7;
  ctx.fillText(displayName, S / 2, nameBase);

  // Accent underline.
  ctx.fillStyle = chipFill;
  const barW = S * 0.14;
  const barH = S * 0.013;
  const barY = nameBase + nameSize * 0.2;
  roundRectPath(ctx, S / 2 - barW / 2, barY, barW, barH, barH / 2);
  ctx.fill();

  let below = barY + barH;
  if (label) {
    const chip = drawChip(ctx, label, S / 2, below + S * 0.028, S * 0.027, chipFill);
    below += S * 0.028 + chip.h;
  }

  if (displayTagline) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'center';
    fitText(ctx, displayTagline, S * 0.5, S * 0.03, 700, 18);
    ctx.fillText(displayTagline, S / 2, below + S * 0.055);
  }

  drawWatermarkPill(ctx, S * 0.135, WHITE, INK);
}
