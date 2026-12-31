'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Picture } from '../Picture';
import { pictureFromLink, type BlogPicture, type ChapterAlbum } from '../pictures';
import { photoUrl } from '../../gallery/drive-photos';
import { ApiError } from '../../lib/api/client';
import { uploadBlogPicture } from '../../lib/api/resources';
import { useGoogleAuth } from '../../lib/auth/GoogleAuth';
import { preparePicture } from './prepare-picture';
import styles from './PicturePicker.module.css';

const PAGE = 24;

function uploadProblem(error: unknown): string {
  if (!(error instanceof ApiError)) return error instanceof Error ? error.message : 'That picture couldn’t be uploaded.';
  // The chapter API is updated separately from this site, and answers 404 until it has the upload route.
  if (error.status === 404) return 'Uploading isn’t switched on yet. Use a link or a chapter photo for now.';
  if (error.status === 429) return 'You’ve uploaded a lot of pictures. Wait an hour, then try again.';
  if (error.isNetworkError) return 'The upload didn’t go through. Check your connection and try again.';
  return error.status >= 500 ? 'The upload didn’t go through. Try again in a moment.' : error.message;
}

/** Shows a chosen file straight from the device, before anything is uploaded. */
function FilePreview({ file, onMissing }: { file: File; onMissing: () => void }) {
  const show = useCallback((image: HTMLImageElement) => {
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={show} alt="" onError={onMissing} />;
}

/** A writer's own picture, a link to one, or a photo from the chapter gallery. */
export default function PicturePicker({ initialFile, onPick, onClose }: { initialFile: File | null; onPick: (picture: BlogPicture) => void; onClose: () => void }) {
  const { credential } = useGoogleAuth();
  const [file, setFile] = useState(initialFile);
  const [isUploading, setIsUploading] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [albums, setAlbums] = useState<ChapterAlbum[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [albumId, setAlbumId] = useState('');
  const [count, setCount] = useState(PAGE);
  const [link, setLink] = useState('');
  const [chosen, setChosen] = useState('');
  const [alt, setAlt] = useState('');
  const [problem, setProblem] = useState('');

  useEffect(() => {
    const box = dialog.current;
    box?.showModal();
    // The album list is large, so it only loads once someone wants a picture.
    import('../../data/drive-albums.json').then(({ default: list }) => setAlbums(list), () => setHasFailed(true));
    return () => box?.close();
  }, []);

  // The page hides the editor when a sign-in expires. An open dialog would then block the sign-in button.
  useEffect(() => {
    if (!credential) onClose();
  }, [credential, onClose]);

  const album = albums?.find(({ id }) => id === albumId) ?? albums?.[0];

  function choose(src: string) {
    setChosen(src);
    setFile(null);
    setProblem('');
  }

  async function add() {
    if (isUploading) return;
    if (!chosen && !file) return setProblem('Choose a picture first.');
    if (!alt.trim()) return setProblem('Describe the picture for people who can’t see it.');
    let src = chosen;
    if (file) {
      setProblem('');
      setIsUploading(true);
      try {
        src = await uploadBlogPicture(credential ?? '', await preparePicture(file));
      } catch (error) {
        setProblem(uploadProblem(error));
        return;
      } finally {
        setIsUploading(false);
      }
      // Closed while it was uploading.
      if (!dialog.current?.open) return;
    }
    onPick({ src, alt: alt.trim().replace(/[[\]\\]/g, '') });
  }

  return (
    // Escape and the close button both end here, so the editor always gets its place back.
    <dialog ref={dialog} className={styles.picker} aria-labelledby="picker-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className={styles.head}>
        <h2 id="picker-title">Add a picture</h2>
        <button type="button" className={styles.close} onClick={onClose}>Close</button>
      </div>

      <label htmlFor="picture-file">From your phone or computer</label>
      <input
        id="picture-file"
        type="file"
        accept="image/*"
        onChange={(event) => {
          const [picked] = event.target.files ?? [];
          // Cleared so that choosing the same file again still counts as a change.
          event.target.value = '';
          if (!picked) return;
          setChosen('');
          setLink('');
          setProblem('');
          setFile(picked);
        }}
      />
      {file && <p className={styles.hint}>Chosen: {file.name}</p>}

      <label className={styles.or} htmlFor="picture-link">Or paste a picture link</label>
      <input
        id="picture-link"
        type="url"
        placeholder="https://…"
        value={link}
        onChange={(event) => {
          const { value } = event.target;
          setLink(value);
          const src = pictureFromLink(value);
          choose(src ?? '');
          if (value.trim() && !src) setProblem('Use a full link starting with https://. For Google Drive, link to one picture, not a folder.');
        }}
      />
      <p className={styles.hint}>Any website works. A Google Drive picture must be shared with “Anyone with the link”.</p>

      <p className={styles.or}>Or choose a chapter photo</p>
      {hasFailed && <p role="alert">Couldn’t load the chapter photos. You can still use a link.</p>}
      {!albums && !hasFailed && <p role="status">Loading photos…</p>}
      {albums && album && (
        <>
          <select aria-label="Album" value={album.id} onChange={(event) => { setAlbumId(event.target.value); setCount(PAGE); }}>
            {albums.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
          <ul className={styles.photos}>
            {album.photos.slice(0, count).map((id, index) => {
              const src = photoUrl(id);
              return (
                <li key={id}>
                  <button type="button" aria-pressed={chosen === src} aria-label={`${album.title}, photo ${index + 1}`} onClick={() => { setLink(''); choose(src); }}>
                    <Picture src={src} alt="" sizes="130px" />
                  </button>
                </li>
              );
            })}
          </ul>
          {count < album.photos.length && <button type="button" className={styles.more} onClick={() => setCount(count + PAGE)}>Show more photos</button>}
        </>
      )}

      <div className={styles.foot}>
        {file && <span className={styles.preview}><FilePreview file={file} onMissing={() => setProblem('This browser can’t open that picture. Save it as a JPEG or PNG, then try again.')} /></span>}
        {chosen && <span className={styles.preview}><Picture key={chosen} src={chosen} alt="" sizes="100px" onMissing={() => setProblem('That picture couldn’t be loaded. Check the link and that anyone can open it.')} /></span>}
        <div className={styles.describe}>
          <label htmlFor="picture-alt">Describe the picture</label>
          <input id="picture-alt" value={alt} maxLength={200} placeholder="e.g. Students sharing a laptop at Builders Jam" onChange={(event) => { setAlt(event.target.value); setProblem(''); }}
            // Inside the article form, Enter would otherwise save the draft.
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void add(); } }} />
        </div>
        <button type="button" className="btn-primary" disabled={isUploading} onClick={() => void add()}>{isUploading ? 'Uploading…' : 'Add picture'}</button>
        {problem && <p className={styles.problem} role="alert">{problem}</p>}
      </div>
    </dialog>
  );
}
