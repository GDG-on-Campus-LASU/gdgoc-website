'use client';

import { useEffect, useRef, useState } from 'react';
import { Picture } from '../Picture';
import { pictureFromLink, type BlogPicture, type ChapterAlbum } from '../pictures';
import { photoUrl } from '../../gallery/drive-photos';
import styles from './PicturePicker.module.css';

const PAGE = 24;

/** Pictures come from the chapter gallery or a link, because the chapter API only takes uploads from admins. */
export default function PicturePicker({ onPick, onClose }: { onPick: (picture: BlogPicture) => void; onClose: () => void }) {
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

  const album = albums?.find(({ id }) => id === albumId) ?? albums?.[0];

  function choose(src: string) {
    setChosen(src);
    setProblem('');
  }

  function add() {
    if (!chosen) return setProblem('Choose a photo or paste a picture link first.');
    if (!alt.trim()) return setProblem('Describe the picture for people who can’t see it.');
    onPick({ src: chosen, alt: alt.trim().replace(/[[\]\\]/g, '') });
  }

  return (
    // Escape and the close button both end here, so the editor always gets its place back.
    <dialog ref={dialog} className={styles.picker} aria-labelledby="picker-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className={styles.head}>
        <h2 id="picker-title">Add a picture</h2>
        <button type="button" className={styles.close} onClick={onClose}>Close</button>
      </div>

      <label htmlFor="picture-link">Picture link</label>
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
      <p className={styles.hint}>A Google Drive link works if the picture is shared with “Anyone with the link”.</p>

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
        {chosen && <span className={styles.preview}><Picture key={chosen} src={chosen} alt="" sizes="100px" onMissing={() => setProblem('That picture couldn’t be loaded. Check the link and that anyone can open it.')} /></span>}
        <div className={styles.describe}>
          <label htmlFor="picture-alt">Describe the picture</label>
          <input id="picture-alt" value={alt} maxLength={200} placeholder="e.g. Students sharing a laptop at Builders Jam" onChange={(event) => { setAlt(event.target.value); setProblem(''); }}
            // Inside the article form, Enter would otherwise save the draft.
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); add(); } }} />
        </div>
        <button type="button" className="btn-primary" onClick={add}>Add picture</button>
        {problem && <p className={styles.problem} role="alert">{problem}</p>}
      </div>
    </dialog>
  );
}
