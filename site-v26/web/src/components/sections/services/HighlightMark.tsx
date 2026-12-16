"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Desktop with a mouse, wide enough: the same conditions as the CSS (ServicesClose.module.css). */
const DESKTOP = "(hover: hover) and (min-width: 1024px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/**
 * The marker is drawn while the banner enters the window: from 55% of the way in (when the marked
 * words are on screen) until it is fully in (its bottom edge at the bottom of the window), so it
 * is complete before the footer begins to show. The same range as `animation-range: entry 55% entry 100%` in the CSS.
 */
const START = 0.55;
const END = 1;

/**
 * The red marker highlight in the Services closing banner (UI Update 17). The drawing itself is
 * CSS: in browsers with scroll-driven animations the background grows with the scroll position
 * and this component does nothing. Only in browsers without them (for example Firefox), on desktop
 * with a mouse and without reduced motion, it sets the same background size from the scroll
 * position, at most once a frame, without re-rendering. Everywhere else the marker is complete.
 */
export default function HighlightMark({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const mark = ref.current;
    const banner = mark?.closest<HTMLElement>("[data-cta-banner]");
    if (!mark || !banner || CSS.supports("animation-timeline: view()")) return;
    const desktop = window.matchMedia(DESKTOP);
    const reduced = window.matchMedia(REDUCED_MOTION);
    let frame = 0;

    const draw = () => {
      frame = 0;
      if (!desktop.matches || reduced.matches) {
        mark.style.removeProperty("background-size");
        return;
      }
      const r = banner.getBoundingClientRect();
      const entered = (window.innerHeight - r.top) / r.height; // 0 at the bottom edge, 1 fully in
      const progress = Math.min(1, Math.max(0, (entered - START) / (END - START)));
      mark.style.backgroundSize = `${progress * 100}% 100%`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    desktop.addEventListener("change", schedule);
    reduced.addEventListener("change", schedule);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", schedule);
      reduced.removeEventListener("change", schedule);
      mark.style.removeProperty("background-size");
    };
  }, []);

  return (
    <mark ref={ref} className={className}>
      {children}
    </mark>
  );
}
