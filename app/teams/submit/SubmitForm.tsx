'use client';

/**
 * /teams/submit — a committee member fills in their own profile.
 *
 * A submission does not appear on
 * the site: it goes to the API as `pending` and a lead publishes it.
 *
 * The photo is downscaled in the browser before upload. That is not a nicety —
 * serverless functions cap a request body at 4.5 MB, and phone photos are
 * routinely larger, so an untouched file would be rejected by the platform
 * before our own 6 MB rule ever ran. Resizing also means we store a 1200px
 * avatar instead of a 12-megapixel original nobody will ever see at that size.
 */

import { FormEvent, useRef, useState } from 'react';
import Link from 'next/link';
import { useSubmitTeamProfile, useTenureSettings } from '../../lib/api/hooks';
import { isApiConfigured } from '../../lib/api/client';
import styles from './page.module.css';

/**
 * The teams someone can put themselves down for.
 *
 * Values must match the API's `team_members.category` constraint exactly.
 *
 * Full team names here, not the directory's short pills: a person picking from
 * this list is saying which team they are on, and "Content" on its own does
 * not tell them whether the content creation team is what is meant.
 */
const CATEGORIES = [
  { value: 'leads', label: 'Community Lead / Co-Lead' },
  { value: 'programs', label: 'Programs Team' },
  { value: 'technical', label: 'Technical Team' },
  { value: 'community', label: 'Community Management Team' },
  { value: 'content', label: 'Content Creation Team' },
  { value: 'mentorship', label: 'Mentorship Team' },
  { value: 'design', label: 'Design Team' },
] as const;

const SOCIAL_FIELDS = [
  { name: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/your-name' },
  { name: 'github', label: 'GitHub', placeholder: 'https://github.com/your-name' },
  { name: 'twitter', label: 'X / Twitter', placeholder: 'https://x.com/your-name' },
  { name: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/your-name' },
  { name: 'website', label: 'Personal site', placeholder: 'https://your-site.com' },
] as const;

/** Longest edge of the stored photo, in pixels. */
const MAX_IMAGE_EDGE = 1200;
const JPEG_QUALITY = 0.85;

type SubmitState = { status: 'idle' } | { status: 'success' };

/**
 * Downscale and re-encode in a canvas.
 *
 * Returns the original file untouched if anything goes wrong — a failure to
 * optimise should not stop someone submitting. The server validates the bytes
 * either way, so a passthrough is safe.
 */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));

    // Already small enough and not huge on disk: leave it alone.
    if (scale === 1 && file.size < 1_500_000) {
      bitmap.close();
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      return file;
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
    );
    if (!blob) return file;

    const base = file.name.replace(/\.[^.]+$/, '') || 'photo';
    return new File([blob], `${base}.jpg`, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

export default function SubmitForm() {
  const [state, setState] = useState<SubmitState>({ status: 'idle' });
  const submission = useSubmitTeamProfile();

  /**
   * Shown, never sent. The API stamps the submission with whichever session it
   * has open — which year's committee is being collected is not the
   * submitter's call, any more than their slug or accent is.
   */
  const { data: tenureSettings } = useTenureSettings();
  const openSession = tenureSettings?.openForSubmissions;
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoNote, setPhotoNote] = useState<string>('');
  const [isPreparing, setIsPreparing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onPhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    if (!picked) return;

    setIsPreparing(true);
    setPhotoNote('Preparing photo…');
    const prepared = await shrinkImage(picked);
    setIsPreparing(false);

    setPhoto(prepared);
    setPhotoPreview(URL.createObjectURL(prepared));

    const kb = Math.round(prepared.size / 1024);
    setPhotoNote(
      prepared.size < picked.size
        ? `${prepared.name} · resized to ${kb} KB`
        : `${prepared.name} · ${kb} KB`,
    );
  };

  const clearPhoto = () => {
    setPhoto(null);
    setPhotoPreview('');
    setPhotoNote('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submission.isPending || isPreparing) return;

    const form = event.currentTarget;
    const values = new FormData(form);

    // A bot that filled the hidden field gets the same screen as everyone
    // else, and nothing is sent.
    if (String(values.get('hp_website') ?? '').length > 0) {
      setState({ status: 'success' });
      return;
    }

    submission.mutate(
      {
        name: String(values.get('name') ?? ''),
        role: String(values.get('role') ?? ''),
        category: String(values.get('category') ?? ''),
        email: String(values.get('email') ?? ''),
        note: String(values.get('note') ?? ''),
        socials: Object.fromEntries(
          SOCIAL_FIELDS.map((field) => [
            field.name,
            String(values.get(`social_${field.name}`) ?? ''),
          ]),
        ),
        photo,
      },
      {
        onSuccess: () => {
          form.reset();
          clearPhoto();
          setState({ status: 'success' });
        },
      },
    );
  };

  if (state.status === 'success') {
    return (
      <main id="main" className={styles.main}>
        <section className={styles.registerSection}>
          <span className={styles.blueGlow} aria-hidden="true" />
          <span className={styles.greenGlow} aria-hidden="true" />
          <div className="container">
            <div className={styles.formShell}>
              <div className={styles.successPanel}>
                <div className={styles.successBadge} aria-hidden="true">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 6L9 17l-5-5"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h1 className={styles.successTitle}>Thanks — that&apos;s in</h1>
                <p className={styles.successBody}>
                  Your details are with the leads for review. Once they approve it, your profile
                  appears on the team page.
                </p>
                <Link href="/teams" className={styles.photoButton}>
                  Back to the team
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const busy = submission.isPending || isPreparing;

  return (
    <main id="main" className={styles.main}>
      <section className={styles.registerSection}>
        <span className={styles.blueGlow} aria-hidden="true" />
        <span className={styles.greenGlow} aria-hidden="true" />

        <div className="container">
          <header className={styles.heroHeader}>
            <p className={styles.heroEyebrow}>
              {openSession ? `${openSession} committee` : 'Committee'}
            </p>
            <h1 className={styles.heroTitle}>Add yourself to the team page</h1>
            <p className={styles.heroSubtitle}>
              {openSession
                ? `Joining the ${openSession} committee? Fill this in once and your profile goes live after a lead approves it.`
                : 'Fill this in once and your profile goes live after a lead approves it.'}
            </p>
          </header>

          <div className={styles.formShell}>
            <form className={styles.formGrid} onSubmit={onSubmit} noValidate={false}>
              <p className={styles.reviewNotice}>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                >
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 8v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="12" cy="16.3" r="1.1" fill="currentColor" />
                </svg>
                {openSession ? `This goes to the ${openSession} committee list. ` : ''}
                Nothing here appears on the site straight away. A lead reviews every submission
                first. Your email is only used to reach you about this profile and is never
                published.
              </p>

              <div className={styles.fieldGroup}>
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={160}
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  disabled={busy}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="role">Role on the committee</label>
                <input
                  id="role"
                  name="role"
                  type="text"
                  required
                  maxLength={160}
                  placeholder="Technical Team Lead"
                  disabled={busy}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="category">Team</label>
                <select id="category" name="category" required defaultValue="" disabled={busy}>
                  <option value="" disabled>
                    Choose a team
                  </option>
                  {CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  maxLength={200}
                  autoComplete="email"
                  placeholder="you@example.com"
                  disabled={busy}
                />
              </div>

              <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
                <label htmlFor="photo">Photo</label>
                <div className={styles.photoRow}>
                  {photoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photoPreview} alt="" className={styles.photoPreview} />
                  ) : (
                    <div className={styles.photoPlaceholder} aria-hidden="true">
                      +
                    </div>
                  )}

                  <div className={styles.photoActions}>
                    <input
                      ref={fileInputRef}
                      id="photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className={styles.visuallyHidden}
                      onChange={onPhotoChange}
                      disabled={busy}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className={styles.photoButton}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={busy}
                      >
                        {photo ? 'Change photo' : 'Choose photo'}
                      </button>
                      {photo && (
                        <button
                          type="button"
                          className={styles.photoButton}
                          onClick={clearPhoto}
                          disabled={busy}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <p className={styles.photoHint}>
                      {photoNote ||
                        'A square headshot works best. Large photos are resized here before upload.'}
                    </p>
                  </div>
                </div>
              </div>

              {SOCIAL_FIELDS.map((field) => (
                <div className={styles.fieldGroup} key={field.name}>
                  <label htmlFor={`social_${field.name}`}>{field.label} (optional)</label>
                  <input
                    id={`social_${field.name}`}
                    name={`social_${field.name}`}
                    type="url"
                    maxLength={500}
                    placeholder={field.placeholder}
                    disabled={busy}
                  />
                </div>
              ))}

              <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
                <label htmlFor="note">Anything the leads should know (optional)</label>
                <textarea
                  id="note"
                  name="note"
                  maxLength={1000}
                  placeholder="A correction to an existing profile, a preferred name, anything else."
                  disabled={busy}
                />
              </div>

              {/* Honeypot: a real person never fills a hidden field. */}
              <input
                type="text"
                name="hp_website"
                tabIndex={-1}
                autoComplete="off"
                className={styles.visuallyHidden}
                aria-hidden="true"
              />

              {!isApiConfigured() && (
                <p className={styles.errorNote} role="alert">
                  This form is not configured yet: NEXT_PUBLIC_API_BASE_URL is unset.
                </p>
              )}

              {submission.isError && (
                <p className={styles.errorNote} role="alert">
                  {submission.error.fieldSummary}
                </p>
              )}

              <div className={`${styles.actionsRow} ${styles.fullWidth}`}>
                <p className={styles.photoHint}>
                  Submitting sends this to the leads for review.
                </p>
                <button type="submit" className="btn-primary" disabled={busy}>
                  {submission.isPending ? 'Sending…' : isPreparing ? 'Preparing photo…' : 'Submit for review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
