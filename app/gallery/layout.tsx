import Link from "next/link";
import type { ReactNode } from "react";
import { Mark } from "../Masthead";
import styles from "./gallery.module.css";

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return <div className={styles.archive}>
    <a className="skip" href="#main">Skip to photos</a>
    <header className={styles.bar}>
      <Link href="/gallery" className={styles.brand}><Mark /> GDGOC LASU Gallery</Link>
      <Link href="/">Chapter site</Link>
    </header>
    {children}
  </div>;
}
