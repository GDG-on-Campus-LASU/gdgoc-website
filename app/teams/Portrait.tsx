"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./teams.module.css";

export function Portrait({ portrait, initials }: { portrait?: string; initials: string }) {
  const [failed, setFailed] = useState<string>();
  return portrait && portrait !== failed
    // Uploaded portraits come from a route that reads private storage, so only the built-in files are resized.
    ? <Image className={styles.portrait} src={portrait} width={192} height={192} sizes="(max-width: 540px) 100vw, (max-width: 780px) 50vw, (max-width: 1080px) 33vw, 280px" alt="" unoptimized={portrait.startsWith("/teams/portrait/")} onError={() => setFailed(portrait)} />
    : <span className={styles.initials} aria-hidden="true">{initials}</span>;
}
