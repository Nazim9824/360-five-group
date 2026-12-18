"use client";

import { useEffect, useRef } from "react";

/** One-time image reveal. Uses the existing scroll-marker convention without changing the layout. */
export default function ServicesImageExpansion() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = marker.current?.closest<HTMLElement>("[data-cta-banner]");
    if (!section || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    section.dataset.imageExpansion = "ready";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.12)) return;
      section.dataset.imageExpansion = "played";
      observer.disconnect();
    }, { threshold: 0.12 });

    const onMotionChange = () => {
      if (!reduced.matches) return;
      section.dataset.imageExpansion = "complete";
      observer.disconnect();
    };
    reduced.addEventListener("change", onMotionChange);
    observer.observe(section);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", onMotionChange);
      delete section.dataset.imageExpansion;
    };
  }, []);
  return <span ref={marker} hidden />;
}
