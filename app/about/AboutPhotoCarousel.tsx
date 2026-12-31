"use client";

import Image from "next/image";
import { useState } from "react";
import { Sparkle } from "../components/Doodles";
import styles from "./page.module.css";

const galleryImages = ["/lasu/about/community-3.webp", "/lasu/about/community-5.webp", "/lasu/about/community-7.webp"];
const positionClasses = [
  styles.photoLeft,
  styles.photoCenter,
  styles.photoRight,
];

export default function AboutPhotoCarousel() {
  const [positions, setPositions] = useState([2, 0, 1]);

  const moveToCenter = (imageIndex: number) => {
    setPositions((current) => {
      const selectedPosition = current.indexOf(imageIndex);
      if (selectedPosition === 1) return current;

      const next = [...current];
      [next[1], next[selectedPosition]] = [next[selectedPosition], next[1]];
      return next;
    });
  };

  return (
    <div
      className={styles.photoStack}
      role="group"
      aria-roledescription="carousel"
      aria-label="GDGOC LASU community photos"
    >
      {galleryImages.map((src, index) => {
        const position = positions.indexOf(index);
        const isCentered = position === 1;

        return (
          <button
            key={src}
            type="button"
            className={`${styles.photoFrame} ${positionClasses[position]}`}
            onClick={() => moveToCenter(index)}
            aria-label={
              isCentered
                ? `Community photo ${index + 1}, centered`
                : `Move community photo ${index + 1} to the center`
            }
            aria-pressed={isCentered}
          >
            <Image
              src={src}
              alt="GDGOC LASU community session"
              fill
              sizes="(max-width: 900px) 90vw, 32vw"
              className={styles.photoImg}
            />
          </button>
        );
      })}
      <Sparkle className={styles.sparkle} />
      <span className={styles.photoStatus} aria-live="polite">
        Photo {positions[1] + 1} of {galleryImages.length}
      </span>
    </div>
  );
}
