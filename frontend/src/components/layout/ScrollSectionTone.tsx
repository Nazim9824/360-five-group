"use client";
import { useEffect, useRef } from "react";

/** Shared Team-style scroll progress: entry at viewport bottom, completion at sticky header.
 * The foreground crossover keeps black/white text readable rather than fading through grey.
 */
export default function ScrollSectionTone({ crossover = 0.545 }: { crossover?: number }) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = marker.current?.closest("section");
    if (!section || !CSS.supports("color", "color-mix(in srgb, black, white)")) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, previous = -1;
    const clear = () => {
      delete section.dataset.scrollTone;
      for (const key of ["--tone-progress", "--tone-darken", "--tone-soften"]) section.style.removeProperty(key);
    };
    const update = () => {
      frame = 0;
      const header = document.querySelector<HTMLElement>("body > header")?.offsetHeight ?? 0;
      const travel = Math.max(1, window.innerHeight - header);
      const raw = (window.innerHeight - section.getBoundingClientRect().top) / travel;
      const progress = reduced.matches ? 1 : Math.round(Math.max(0, Math.min(1, raw)) * 1000) / 1000;
      if (progress === previous) return;
      previous = progress;
      if (progress === 0 || progress === 1) {
        clear();
        section.dataset.scrollTone = progress === 0 ? "start" : "end";
        return;
      }
      section.style.setProperty("--tone-progress", `${progress * 100}%`);
      section.style.setProperty("--tone-darken", `${Math.min(1, progress / 0.4) * 100}%`);
      section.style.setProperty("--tone-soften", `${Math.max(0, (progress-crossover)/(1-crossover)) * 100}%`);
      section.dataset.scrollTone = progress < crossover ? "light" : "dark";
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive:true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      clear();
    };
  }, [crossover]);
  return <span ref={marker} hidden />;
}
