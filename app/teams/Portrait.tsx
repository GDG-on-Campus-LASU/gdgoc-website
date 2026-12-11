"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./teams.module.css";

export function Portrait({ portrait, initials }: { portrait?: string; initials: string }) {
  const [failed, setFailed] = useState<string>();
  return portrait && portrait !== failed
    ? <Image className={styles.portrait} src={portrait} width={192} height={192} alt="" unoptimized onError={() => setFailed(portrait)} />
    : <span className={styles.initials} aria-hidden="true">{initials}</span>;
}
