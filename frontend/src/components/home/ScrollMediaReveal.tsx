"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ScrollMediaReveal.module.css";

type Props = {
  id?: string;
  /** The picture: any image; its width and height give the final proportions. */
  image: { src: string; width: number; height: number; alt: string };
  /** The text revealed beside the picture (wide screens) or below it (narrow screens). */
  children: ReactNode;
  /** Shown below the whole picture-and-text layout. */
  footer?: ReactNode;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Gentle ease in and out, applied to the scroll position (still fully scroll-controlled). */
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Scroll-driven picture reveal (UI Update 04, homepage About Us).
 *
 * The final layout is ordinary HTML and CSS: picture and text side by side from 901px, the text
 * below the picture on narrower screens. That is also what visitors who ask for reduced motion, or
 * have no JavaScript, see. With motion on, the picture starts full width and scales down to its
 * place as the page scrolls, uncovering the text; scrolling back up reverses it. Only `transform`
 * and `opacity` change while scrolling, so nothing on the page moves around it.
 *
 * - "pinned" (wide screens, when the final layout fits the screen): the section holds in place
 *   below the header while the picture shrinks from covering the whole screen, then scrolls on.
 * - "flow" (phones, tablets, short screens): no pinning; the picture starts full-bleed and tall
 *   and shrinks to its place as it moves up the screen; the text below is uncovered.
 */
export default function ScrollMediaReveal({ id, image, children, footer }: Props) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let mode: "off" | "pinned" | "flow" = "off";
    let frame = 0;
    let headerH = 0;

    const headerHeight = () => document.querySelector<HTMLElement>("body > header")?.offsetHeight ?? 0;

    const parts = () => (track.current && slot.current && media.current && copy.current ? { t: track.current, sl: slot.current, m: media.current, c: copy.current } : null);

    const layout = () => {
      const el = parts();
      if (!el) return; // the page is being left
      headerH = headerHeight();
      section.dataset.motion = "off"; // measure the final layout first
      section.style.removeProperty("--stage-h");
      section.style.removeProperty("--distance");
      section.style.removeProperty("--slack");
      if (reduce.matches) {
        mode = "off";
        reset();
        return;
      }
      const vh = window.innerHeight;
      const stageH = vh - headerH;
      const wide = window.matchMedia("(min-width: 901px)").matches;
      const needed = el.t.offsetHeight;
      mode = wide && needed + 48 <= stageH ? "pinned" : "flow";
      section.dataset.motion = mode;
      if (mode === "pinned") {
        section.style.setProperty("--stage-h", `${stageH}px`);
        section.style.setProperty("--distance", `${Math.round(stageH * 0.9)}px`);
        section.style.setProperty("--header-h", `${headerH}px`);
        // The empty space below the centred layout on the pinned stage: the footer moves up into it.
        section.style.setProperty("--slack", `${Math.max(0, Math.floor((stageH - needed) / 2))}px`);
      }
      update();
    };

    const reset = () => {
      const el = parts();
      if (!el) return;
      el.m.style.transform = "";
      el.c.style.opacity = "";
      el.c.style.transform = "";
    };

    const update = () => {
      frame = 0;
      const el = parts();
      if (mode === "off" || !el) return;
      const vh = window.innerHeight;
      const vw = document.documentElement.clientWidth;
      const box = el.sl.getBoundingClientRect();
      const [fw, fh] = [box.width, box.height];
      if (!fw || !fh) return;
      let p: number;
      // The start: the area the picture covers before scrolling (left, top, width, height on screen,
      // given where its final box is now).
      let start: { left: number; top: number; width: number; height: number };
      if (mode === "pinned") {
        const t = el.t.getBoundingClientRect();
        const distance = parseFloat(section.style.getPropertyValue("--distance"));
        p = clamp((headerH - t.top) / distance);
        start = { left: 0, top: Math.max(t.top, headerH), width: vw, height: vh - headerH };
      } else {
        const from = vh * 0.8;
        const to = headerH + vh * 0.1;
        p = clamp((from - box.top) / (from - to));
        start = { left: 0, top: box.top, width: vw, height: Math.min(Math.max((fh * vw) / fw, vh * 0.62), vh * 0.8) };
      }
      const e = ease(p);
      // Uniform scale (no stretching): cover the start area, centred on it; the rest is clipped.
      const s0 = Math.max(start.width / fw, start.height / fh);
      const x0 = start.left + (start.width - fw * s0) / 2 - box.left;
      const y0 = (mode === "pinned" ? start.top + (start.height - fh * s0) / 2 : start.top) - box.top;
      const s = s0 + (1 - s0) * e;
      el.m.style.transform = `translate3d(${(x0 * (1 - e)).toFixed(2)}px, ${(y0 * (1 - e)).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      // The text: uncovered as the picture moves away, and faded in over the second half.
      const o = ease(clamp((p - 0.35) / 0.55));
      el.c.style.opacity = o.toFixed(3);
      el.c.style.transform = mode === "pinned" ? `translate3d(${((1 - o) * 40).toFixed(1)}px, 0, 0)` : `translate3d(0, ${((1 - o) * 24).toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(() => layout());
    observer.observe(document.documentElement);
    reduce.addEventListener("change", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    layout();
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", layout);
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={root} id={id} className={styles.section} data-motion="off">
      <div ref={track} className={styles.track}>
        <div className={styles.stage}>
          <div className={`wrap ${styles.layout}`}>
            <div ref={slot} className={styles.slot} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
              <div ref={media} className={styles.media}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, like the rest of the site */}
                <img src={image.src} alt={image.alt} width={image.width} height={image.height} decoding="async" />
              </div>
            </div>
            <div ref={copy} className={styles.copy}>
              {children}
            </div>
          </div>
        </div>
      </div>
      {footer && <div className={`wrap ${styles.footer}`}>{footer}</div>}
    </section>
  );
}
