'use client';

import { useEffect, useRef } from 'react';
import { useTeamMembers } from '../lib/api/hooks';
import GDGMark from '../components/GDGMark';
import { Sparkle } from '../components/Doodles';
import { EXPORT_SIZE, accents, drawDp, type TemplateId } from './dpCanvas';
import styles from './DpHero.module.css';

const SAMPLE_SIZE = 540;

/** One sample per template, each in a different accent. */
const samples: { template: TemplateId; accent: string }[] = [
  { template: 'block', accent: accents[1].value },
  { template: 'badge', accent: accents[0].value },
  { template: 'full', accent: accents[3].value },
];

const steps = ['Add a photo', 'Type your name', 'Pick a look', 'Download the PNG'];

interface SampleProps {
  template: TemplateId;
  accent: string;
  name: string;
  role: string;
  image?: string;
}

/** A finished DP drawn with the real generator, so the hero shows the actual output. */
function SampleDp({ template, accent, name, role, image }: SampleProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;

    const draw = (photo: HTMLImageElement | null) => {
      const canvas = ref.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx || cancelled) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(SAMPLE_SIZE / EXPORT_SIZE, SAMPLE_SIZE / EXPORT_SIZE);
      drawDp(ctx, {
        name,
        role,
        tagline: 'GDG on Campus LASU',
        accent,
        template,
        photo,
        photoZoom: 1,
        photoPanX: 0,
        photoPanY: 0,
        fontFamily: getComputedStyle(canvas).fontFamily,
      });
    };

    draw(null);
    let photo: HTMLImageElement | null = null;
    if (image) {
      photo = new window.Image();
      photo.onload = () => draw(photo);
      photo.src = image;
    }
    document.fonts?.ready.then(() => draw(photo?.complete && photo.naturalWidth ? photo : null));

    return () => {
      cancelled = true;
    };
  }, [template, accent, name, role, image]);

  return (
    <canvas ref={ref} width={SAMPLE_SIZE} height={SAMPLE_SIZE} className={styles.sampleCanvas} />
  );
}

/**
 * The DP page's own masthead: copy on the left, a fan of finished DPs on the
 * right (one per template, made from the team's real photos), and an ink
 * strip with the four steps underneath.
 */
export default function DpHero() {
  const { data: members = [] } = useTeamMembers();
  const people = members.filter((member) => member.image).slice(0, samples.length);

  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <GDGMark size={18} />
            DP generator
          </p>

          <h1 className={styles.title}>
            Wear the chapter on your{' '}
            <span className={styles.marked}>
              profile
              <Sparkle className={styles.sparkle} size={40} />
            </span>
            .
          </h1>

          <p className={styles.subtitle}>
            Make a GDGOC LASU display picture for WhatsApp, X, LinkedIn and Instagram. It is
            drawn in your browser, so your photo never leaves your phone.
          </p>

          <div className={styles.actions}>
            <a href="#studio" className="btn-primary">
              Make yours
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 3V13M8 13L4 9M8 13L12 9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <span className={styles.note}>Free · No sign-in · Nothing uploaded</span>
          </div>
        </div>

        {/* Decorative: three example outputs. */}
        <div className={styles.fan} aria-hidden="true">
          {samples.map((sample, i) => {
            const person = people[i];
            return (
              <div key={sample.template} className={styles.card}>
                <SampleDp
                  template={sample.template}
                  accent={sample.accent}
                  name={person?.name ?? 'Your Name'}
                  role={person?.role ?? 'Member'}
                  image={person?.image}
                />
              </div>
            );
          })}
          <span className={`${styles.sticker} ${styles.stickerSize}`}>1080 × 1080</span>
          <span className={`${styles.sticker} ${styles.stickerCount}`}>3 looks</span>
        </div>
      </div>

      <ol className={styles.steps}>
        {steps.map((step, i) => (
          <li key={step} className={styles.step}>
            <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
            {step}
          </li>
        ))}
      </ol>
    </header>
  );
}
