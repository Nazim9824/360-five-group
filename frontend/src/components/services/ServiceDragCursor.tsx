"use client";

import { useEffect, useRef, type RefObject } from "react";
import { cx } from "@/lib/cx";
import cursor from "@/components/team/PartnerGrid.module.css";
import styles from "./ServicesCarousel.module.css";

/** Reuse the Team circle's dimensions, colour, transform, offsets and frame-based following. */
export default function ServiceDragCursor({ areaRef }: { areaRef: RefObject<HTMLDivElement | null> }) {
  const circleRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const area = areaRef.current;
    const circle = circleRef.current;
    if (!area || !circle) return;
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, x = 0, y = 0, inside = false;
    const hide = () => {
      inside = false;
      circle.classList.remove(cursor.visible!);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const place = () => {
      frame = 0;
      const box = area.getBoundingClientRect();
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) return hide();
      circle.style.translate = `${x - box.left + 14}px ${y - box.top - 10}px`;
      circle.classList.add(cursor.visible!);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !desktop.matches || calm.matches) return hide();
      x = event.clientX; y = event.clientY;
      if (!inside) { inside = true; place(); }
      else if (!frame) frame = requestAnimationFrame(place);
    };
    const scrolled = () => { if (inside && !frame) frame = requestAnimationFrame(place); };
    const hidden = () => { if (document.hidden) hide(); };
    area.addEventListener("pointerenter", move);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", scrolled, { passive:true });
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hidden);
    desktop.addEventListener("change", hide);
    calm.addEventListener("change", hide);
    return () => {
      hide();
      area.removeEventListener("pointerenter", move);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hidden);
      desktop.removeEventListener("change", hide);
      calm.removeEventListener("change", hide);
    };
  }, [areaRef]);
  return <span ref={circleRef} aria-hidden="true" data-service-cursor="" className={cx(cursor.circle, styles.dragCursor)}>Drag</span>;
}
