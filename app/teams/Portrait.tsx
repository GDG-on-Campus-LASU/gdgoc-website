"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./teams.module.css";

export function Portrait({ portrait, initials }: { portrait?: string; initials: string }) {
  const [failed, setFailed] = useState<string>();
  return portrait && portrait !== failed
    ? <Image className={styles.portrait} src={portrait} width={280} height={280} sizes="(max-width: 540px) 100vw, (max-width: 780px) 50vw, (max-width: 1080px) 33vw, 280px" alt="" onError={() => setFailed(portrait)} />
    : <span className={styles.initials} aria-hidden="true">{initials}</span>;
}
