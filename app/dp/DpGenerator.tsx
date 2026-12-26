'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import {
  EXPORT_SIZE,
  accents,
  drawDp,
  templates,
  type DpOptions,
  type TemplateId,
} from './dpCanvas';
import styles from './page.module.css';

const ROLES = [
  'Member',
  'Student Developer',
  'Software Engineering',
  'Cloud & Security',
  'Data & AI',
  'Design & Product',
  'Mentor',
  'Organizer',
  'Speaker',
  'Volunteer',
];

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_ZOOM = 3;
/** Arrow-key nudge, as a share of the canvas width. */
const NUDGE = 0.012;

const THUMB_SIZE = 270;

/** A small live render of one template, using the current photo and details. */
function TemplateThumb({ options }: { options: DpOptions }) {
  const ref = useRef<HTMLCanvasElement>(null);

  const { name, role, tagline, accent, template, photo, photoZoom, photoPanX, photoPanY } = options;

  useEffect(() => {
    const draw = () => {
      const canvas = ref.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(THUMB_SIZE / EXPORT_SIZE, THUMB_SIZE / EXPORT_SIZE);
      drawDp(ctx, {
        name,
        role,
        tagline,
        accent,
        template,
        photo,
        photoZoom,
        photoPanX,
        photoPanY,
        fontFamily: getComputedStyle(canvas).fontFamily,
      });
    };
    draw();
    document.fonts?.ready.then(draw);
  }, [name, role, tagline, accent, template, photo, photoZoom, photoPanX, photoPanY]);

  return (
    <canvas
      ref={ref}
      width={THUMB_SIZE}
      height={THUMB_SIZE}
      className={styles.thumbCanvas}
      aria-hidden="true"
    />
  );
}

export default function DpGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('Member');
  const [tagline, setTagline] = useState('GDG on Campus LASU');
  const [accent, setAccent] = useState(accents[0].value);
  const [template, setTemplate] = useState<TemplateId>('block');
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [error, setError] = useState('');
  const [isOver, setIsOver] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [circle, setCircle] = useState(false);

  /* Redraw whenever anything changes. */
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawDp(ctx, {
      name,
      role,
      tagline,
      accent,
      template,
      photo,
      photoZoom: zoom,
      photoPanX: pan.x,
      photoPanY: pan.y,
      // next/font registers Figtree under a generated family name, so read
      // what the page is actually using rather than hard-coding "Figtree".
      fontFamily: getComputedStyle(canvas).fontFamily,
    });
  }, [name, role, tagline, accent, template, photo, zoom, pan]);

  useEffect(() => {
    render();
  }, [render]);

  /* The font may still be loading on first paint — redraw once it lands,
     otherwise the canvas bakes in the fallback face. */
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts) return;
    document.fonts.ready.then(render);
  }, [render]);

  const handleFile = (file: File | undefined) => {
    setError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('That file is not an image. Try a JPG or PNG.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('That image is over 8MB. Try a smaller one.');
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setPhoto(img);
      setPhotoName(file.name);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setError('That image could not be read. Try a different file.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const clearPhoto = () => {
    setPhoto(null);
    setPhotoName('');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsOver(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  /* Drag the preview to reposition the photo. Movement is measured in
     preview pixels and converted to a share of the canvas width, which is
     the unit the drawing code pans in. */
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
    setIsDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const start = dragRef.current;
    if (!start) return;
    const width = event.currentTarget.getBoundingClientRect().width;
    setPan({
      x: start.panX + (event.clientX - start.x) / width,
      y: start.panY + (event.clientY - start.y) / width,
    });
  };

  const endDrag = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-NUDGE, 0],
      ArrowRight: [NUDGE, 0],
      ArrowUp: [0, -NUDGE],
      ArrowDown: [0, NUDGE],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setPan((p) => ({ x: p.x + move[0], y: p.y + move[1] }));
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const slug = (name.trim() || 'gdgoc-lasu').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.href = url;
      link.download = `${slug}-gdgoc-lasu-dp.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <div className={styles.studio}>
      {/* ── Controls ── */}
      <div className={styles.panel}>
        {/* 01 — Photo */}
        <section className={styles.step} aria-labelledby="dp-step-photo">
          <h2 id="dp-step-photo" className={styles.stepTitle}>
            <span className={styles.stepNum}>1</span>
            Your photo
          </h2>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className={styles.fileInput}
            id="dp-photo"
          />

          {photo ? (
            <>
              <div className={styles.fileRow}>
                <span className={styles.fileName}>{photoName}</span>
                <label htmlFor="dp-photo" className={styles.smallBtn}>
                  Replace
                </label>
                <button type="button" onClick={clearPhoto} className={styles.smallBtn}>
                  Remove
                </button>
              </div>

              <label className={styles.zoomRow}>
                <span className={styles.label}>Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={MAX_ZOOM}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className={styles.range}
                  aria-label="Zoom photo"
                />
                <button
                  type="button"
                  className={styles.smallBtn}
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                >
                  Reset
                </button>
              </label>

              <p className={styles.hint}>
                Drag the preview to move your photo into place. On a keyboard, focus the
                preview and use the arrow keys.
              </p>
            </>
          ) : (
            <label
              htmlFor="dp-photo"
              className={`${styles.dropZone} ${isOver ? styles.dropZoneOver : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsOver(true);
              }}
              onDragLeave={() => setIsOver(false)}
              onDrop={onDrop}
            >
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 16V4m0 0 4 4m-4-4L8 8M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
              </svg>
              <span className={styles.dropTitle}>Drop a photo here</span>
              <span className={styles.dropSub}>or click to choose one</span>
            </label>
          )}

          <p className={styles.hint}>
            Your photo never leaves your device. It is drawn in your browser and nothing
            is uploaded.
          </p>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </section>

        {/* 02 — Details */}
        <section className={styles.step} aria-labelledby="dp-step-details">
          <h2 id="dp-step-details" className={styles.stepTitle}>
            <span className={styles.stepNum}>2</span>
            Your details
          </h2>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.label}>Full name</span>
              <input
                type="text"
                value={name}
                maxLength={32}
                placeholder="e.g. Adaeze Okonkwo"
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
              />
              <span className={styles.counter}>{name.length}/32</span>
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Role</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={styles.input}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Tagline or handle</span>
              <input
                type="text"
                value={tagline}
                maxLength={36}
                placeholder="e.g. @yourhandle"
                onChange={(e) => setTagline(e.target.value)}
                className={styles.input}
              />
              <span className={styles.counter}>{tagline.length}/36</span>
            </label>
          </div>
        </section>

        {/* 03 — Style */}
        <section className={styles.step} aria-labelledby="dp-step-style">
          <h2 id="dp-step-style" className={styles.stepTitle}>
            <span className={styles.stepNum}>3</span>
            Make it yours
          </h2>

          <div className={styles.fields}>
            <div className={styles.field}>
              <span className={styles.label}>Template</span>
              <div className={styles.templateGrid}>
                {templates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t.id)}
                    className={`${styles.templateBtn} ${template === t.id ? styles.templateActive : ''}`}
                    aria-pressed={template === t.id}
                  >
                    <TemplateThumb
                      options={{
                        name,
                        role,
                        tagline,
                        accent,
                        template: t.id,
                        photo,
                        photoZoom: zoom,
                        photoPanX: pan.x,
                        photoPanY: pan.y,
                        fontFamily: '',
                      }}
                    />
                    <span className={styles.templateName}>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Accent colour</span>
              <div className={styles.swatchRow}>
                {accents.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAccent(a.value)}
                    className={`${styles.swatch} ${accent === a.value ? styles.swatchActive : ''}`}
                    style={{ '--swatch': a.value } as CSSProperties}
                    aria-label={a.label}
                    aria-pressed={accent === a.value}
                  />
                ))}
              </div>
            </div>

            <p className={styles.hint}>
              Every download carries the GDG mark and the chapter name. That watermark is
              part of the design and cannot be switched off.
            </p>
          </div>
        </section>

        <div className={styles.mobileBar}>
          <button type="button" onClick={download} className={styles.downloadBtn}>
            Download PNG
          </button>
        </div>
      </div>

      {/* ── Preview ── */}
      <div className={styles.previewColumn}>
        <div className={styles.stage}>
          <div className={styles.viewToggle} role="group" aria-label="Preview shape">
            <button
              type="button"
              className={`${styles.viewBtn} ${!circle ? styles.viewBtnOn : ''}`}
              aria-pressed={!circle}
              onClick={() => setCircle(false)}
            >
              Square
            </button>
            <button
              type="button"
              className={`${styles.viewBtn} ${circle ? styles.viewBtnOn : ''}`}
              aria-pressed={circle}
              onClick={() => setCircle(true)}
            >
              Circle crop
            </button>
          </div>

          <div className={`${styles.previewFrame} ${circle ? styles.previewCircle : ''}`}>
            <canvas
              ref={canvasRef}
              width={EXPORT_SIZE}
              height={EXPORT_SIZE}
              className={`${styles.canvas} ${photo ? styles.canvasDraggable : ''} ${isDragging ? styles.canvasDragging : ''}`}
              style={{ touchAction: photo ? 'none' : 'auto' }}
              tabIndex={photo ? 0 : -1}
              aria-label={
                photo
                  ? 'Live preview of your display picture. Drag or use the arrow keys to move your photo.'
                  : 'Live preview of your display picture'
              }
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={onKeyDown}
            />
          </div>
        </div>

        <button type="button" onClick={download} className={styles.downloadBtn}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M9 2V12M9 12L5 8M9 12L13 8M3 15H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download PNG
        </button>

        <p className={styles.previewNote}>
          {circle
            ? 'WhatsApp, Instagram and X crop DPs to a circle like this.'
            : `${EXPORT_SIZE} × ${EXPORT_SIZE} px · PNG · free, no sign-in`}
        </p>
      </div>
    </div>
  );
}
