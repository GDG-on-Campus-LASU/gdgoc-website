import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import styles from './HeroArt.module.css';

interface NoteCardProps {
  kicker: string;
  title: string;
  items: { lead?: string; text: string }[];
  marker?: 'check' | 'number' | 'arrow';
  sticker?: string;
  backTint?: string;
}

const MARKER_CLASS = {
  check: '',
  number: styles.noteListNumbered,
  arrow: styles.noteListArrows,
};

export function NoteCard({ kicker, title, items, marker = 'check', sticker, backTint }: NoteCardProps) {
  return (
    <div className={styles.desk} aria-hidden="true">
      <div
        className={styles.paperBack}
        style={backTint ? ({ '--back-tint': backTint } as CSSProperties) : undefined}
      />
      <div className={styles.paper}>
        <p className={styles.kicker}>{kicker}</p>
        <p className={styles.paperTitle}>{title}</p>
        <ol className={`${styles.noteList} ${MARKER_CLASS[marker]}`}>
          {items.map((item) => (
            <li key={item.text}>
              {item.lead && <strong>{item.lead}</strong>}
              <span>{item.text}</span>
            </li>
          ))}
        </ol>
      </div>
      {sticker && <span className={styles.sticker}>{sticker}</span>}
    </div>
  );
}

interface Tile {
  label: string;
  tint: string;
  icon?: ReactNode;
  note?: string;
}

export function TileGrid({ tiles, sticker, isWall = false }: { tiles: Tile[]; sticker?: string; isWall?: boolean }) {
  return (
    <div className={`${styles.tiles} ${isWall ? styles.wall : ''}`} aria-hidden="true">
      {tiles.map((tile) => (
        <div key={tile.label} className={styles.tile} style={{ '--tile-tint': tile.tint } as CSSProperties}>
          {tile.icon && <span className={styles.tileIcon}>{tile.icon}</span>}
          <span className={styles.tileLabel}>{tile.label}</span>
          {tile.note && <span className={styles.tileNote}>{tile.note}</span>}
        </div>
      ))}
      {sticker && <span className={`${styles.sticker} ${styles.stickerTiles}`}>{sticker}</span>}
    </div>
  );
}

interface TicketProps {
  kicker: string;
  title: string;
  date: string;
  place: string;
  label: string;
  color: string;
}

export function Ticket({ kicker, title, date, place, label, color }: TicketProps) {
  return (
    <div className={styles.ticketDesk} aria-hidden="true">
      <div className={styles.ticket} style={{ '--ticket-color': color } as CSSProperties}>
        <div className={styles.ticketMain}>
          <p className={styles.kicker}>{kicker}</p>
          <p className={styles.ticketLabel}>{label}</p>
          <p className={styles.ticketTitle}>{title}</p>
          <dl className={styles.ticketMeta}>
            <div>
              <dt>When</dt>
              <dd>{date}</dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>{place}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.ticketStub}>
          <span>Admit one</span>
        </div>
      </div>
      <span className={`${styles.sticker} ${styles.stickerTicket}`}>Free for students</span>
    </div>
  );
}

export function PhotoStack({ photos, caption }: { photos: string[]; caption: string }) {
  return (
    <div className={styles.photos} aria-hidden="true">
      {photos.map((src) => (
        <div key={src} className={styles.photo}>
          <Image src={src} alt="" fill sizes="(max-width: 960px) 60vw, 26vw" className={styles.photoImage} />
        </div>
      ))}
      <span className={`${styles.sticker} ${styles.stickerPhotos}`}>{caption}</span>
    </div>
  );
}
