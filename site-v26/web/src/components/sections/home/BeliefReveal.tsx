"use client";

import { useEffect, useRef } from "react";

const DESKTOP = "(hover: hover) and (min-width: 1024px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** The same ranges as HomeBelief.module.css: share of the section's entry into the window. */
const RANGES = [
  [0.2, 0.55],
  [0.6, 1],
] as const;

/**
 * UI Update 21: the Vision-then-Mission scroll reveal for browsers without CSS scroll-driven
 * animations (where they exist, the CSS does it all and this does nothing). Desktop with a mouse
 * and no reduced motion only; otherwise the cards are left as they are, fully shown.
 */
export default function BeliefReveal() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = marker.current?.closest<HTMLElement>("[data-belief]");
    if (!section || CSS.supports("animation-timeline: view()")) return;
    const cards = [...section.querySelectorAll<HTMLElement>("article")];
    const desktop = window.matchMedia(DESKTOP);
    const reduced = window.matchMedia(REDUCED_MOTION);
    let frame = 0;
    const clear = () => cards.forEach((c) => { c.style.removeProperty("opacity"); c.style.removeProperty("transform"); });
    const update = () => {
      frame = 0;
      if (!desktop.matches || reduced.matches) return clear();
      const r = section.getBoundingClientRect();
      const entry = (window.innerHeight - r.top) / Math.min(r.height, window.innerHeight);
      cards.forEach((card, i) => {
        const [a, b] = RANGES[i] ?? RANGES[1];
        const p = Math.min(1, Math.max(0, (entry - a) / (b - a)));
        card.style.opacity = String(p);
        card.style.transform = p === 1 ? "" : `translateY(${(1 - p) * 32}px)`;
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    desktop.addEventListener("change", schedule);
    reduced.addEventListener("change", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", schedule);
      reduced.removeEventListener("change", schedule);
      clear();
    };
  }, []);
  return <span ref={marker} hidden />;
}
