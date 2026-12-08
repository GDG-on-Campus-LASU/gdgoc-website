'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  EXPORT_SIZE,
  accents,
  drawDp,
  templates,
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

export default function DpGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('Member');
  const [tagline, setTagline] = useState('GDG on Campus LASU');
  const [accent, setAccent] = useState(accents[0].value);
  const [template, setTemplate] = useState<TemplateId>('block');
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'profile' | 'style'>('profile');

  /* Redraw whenever anything changes. */
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawDp(ctx, { name, role, tagline, accent, template, photo });
  }, [name, role, tagline, accent, template, photo]);

  useEffect(() => {
    render();
  }, [render]);

  /* Space Grotesk may still be loading on first paint — redraw once it lands,
     otherwise the canvas bakes in the fallback font. */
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
    if (fileInputRef.current) fileInputRef.current.value = '';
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
        <div className={styles.tabs} role="tablist" aria-label="DP settings">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={`${styles.tab} ${tab === 'profile' ? styles.tabActive : ''}`}
            onClick={() => setTab('profile')}
          >
            Profile
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'style'}
            className={`${styles.tab} ${tab === 'style' ? styles.tabActive : ''}`}
            onClick={() => setTab('style')}
          >
            Style
          </button>
        </div>

        {tab === 'profile' ? (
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

            <div className={styles.field}>
              <span className={styles.label}>Profile photo</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className={styles.fileInput}
                id="dp-photo"
              />
              <label htmlFor="dp-photo" className={styles.fileButton}>
                {photo ? 'Change photo' : 'Upload a photo'}
              </label>

              {photo && (
                <div className={styles.fileRow}>
                  <span className={styles.fileName}>{photoName}</span>
                  <button type="button" onClick={clearPhoto} className={styles.clearBtn}>
                    Remove
                  </button>
                </div>
              )}

              <p className={styles.hint}>
                Cropped to fit automatically. Your photo never leaves your device — the
                image is drawn in your browser and nothing is uploaded.
              </p>
              {error && <p className={styles.error}>{error}</p>}
            </div>
          </div>
        ) : (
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
                    <span className={styles.templateName}>{t.label}</span>
                    <span className={styles.templateHint}>{t.hint}</span>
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
              Every download carries the GDG mark and the chapter name — that watermark is
              baked in and cannot be switched off.
            </p>
          </div>
        )}
      </div>

      {/* ── Preview ── */}
      <div className={styles.previewColumn}>
        <div className={styles.previewFrame}>
          <canvas
            ref={canvasRef}
            width={EXPORT_SIZE}
            height={EXPORT_SIZE}
            className={styles.canvas}
            aria-label="Live preview of your display picture"
          />
        </div>

        <button type="button" onClick={download} className={styles.downloadBtn}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M9 2V12M9 12L5 8M9 12L13 8M3 15H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download PNG
        </button>

        <p className={styles.previewNote}>
          {EXPORT_SIZE} × {EXPORT_SIZE} px · PNG · free, no sign-in
        </p>
      </div>
    </div>
  );
}
