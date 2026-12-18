"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./ContactPhotoBox.module.css";

type Props = {
  photos: readonly string[];
  country: string;
};

const preload = (src: string) => {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
};

export default function ContactPhotoBox({ photos, country }: Props) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const reducedMotion = useRef(false);

  const stop = useCallback((reset: boolean) => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
    if (reset) setIndex(0);
  }, []);

  const start = useCallback(() => {
    if (photos.length < 2 || reducedMotion.current || timer.current !== null) return;
    preload(photos[(index + 1) % photos.length]);
    setPlaying(true);
    timer.current = window.setInterval(() => {
      setIndex((current) => {
        const next = (current + 1) % photos.length;
        preload(photos[(next + 1) % photos.length]);
        return next;
      });
    }, 3000);
  }, [index, photos]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = query.matches;
    const update = () => {
      reducedMotion.current = query.matches;
      if (query.matches) stop(true);
    };
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
      stop(false);
    };
  }, [stop]);

  const toggleTouch = () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (playing) stop(true);
    else start();
  };

  const onPointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") {
      start();
    }
  };

  const onPointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") stop(true);
  };

  return (
    <button
      type="button"
      className={styles.box}
      aria-label={`View ${country} photographs`}
      aria-pressed={playing}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onClick={toggleTouch}
    >
      {photos.map((photo, photoIndex) => (
        // eslint-disable-next-line @next/next/no-img-element -- supplied locally optimized WebP
        <img
          key={photo}
          className={`${styles.photo} ${photoIndex === index ? styles.visible : ""}`}
          src={photo}
          alt=""
          aria-hidden="true"
          width={1200}
          height={1200}
          loading={photoIndex === 0 ? "eager" : "lazy"}
          decoding="async"
        />
      ))}
    </button>
  );
}
