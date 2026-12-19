"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./CoreValueIcon.module.css";

type CoreValueKind = "reliability" | "professionalism" | "competitiveness";

export default function CoreValueIcon({ kind, className }: { kind: CoreValueKind; className: string }) {
  const motif = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = motif.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.CSS?.supports?.("animation-timeline: view()") || !("IntersectionObserver" in window)) return;

    element.dataset.grow = "ready";
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as SVGSVGElement).dataset.grow = "play";
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const shapeStyle = (i: number, n: number): CSSProperties => ({ "--i": String(i), "--n": String(n) } as CSSProperties);

  return (
    <svg ref={motif} className={`${className} ${styles.icon}`} viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false">
      {kind === "reliability" && <>
        <rect className={styles.centre} style={shapeStyle(0, 3)} x="0" y="0" width="100" height="100" fill="#D71920" />
        <rect className={styles.centre} style={shapeStyle(1, 3)} x="18" y="18" width="64" height="64" fill="#EF5B62" />
        <rect className={styles.centre} style={shapeStyle(2, 3)} x="36" y="36" width="28" height="28" fill="#FFF0F0" />
      </>}
      {kind === "professionalism" && <>
        <defs>
          <linearGradient id="cv-professionalism-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D71920" /><stop offset="1" stopColor="#EF5B62" /></linearGradient>
          <linearGradient id="cv-professionalism-pink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EF5B62" /><stop offset="1" stopColor="#FFF0F0" /></linearGradient>
        </defs>
        <rect className={styles.centre} style={shapeStyle(0, 4)} x="0" y="0" width="48" height="48" fill="url(#cv-professionalism-red)" />
        <rect className={styles.centre} style={shapeStyle(1, 4)} x="52" y="0" width="48" height="48" fill="url(#cv-professionalism-pink)" />
        <rect className={styles.centre} style={shapeStyle(3, 4)} x="0" y="52" width="48" height="48" fill="#FFB7BB" />
        <rect className={styles.centre} style={shapeStyle(2, 4)} x="52" y="52" width="48" height="48" fill="url(#cv-professionalism-red)" />
      </>}
      {kind === "competitiveness" && <>
        <rect className={styles.rise} style={shapeStyle(0, 3)} x="0" y="50" width="32" height="50" fill="#D71920" />
        <rect className={styles.rise} style={shapeStyle(1, 3)} x="34" y="25" width="32" height="75" fill="#EF5B62" />
        <rect className={styles.rise} style={shapeStyle(2, 3)} x="68" y="0" width="32" height="100" fill="#FFB7BB" />
      </>}
    </svg>
  );
}
