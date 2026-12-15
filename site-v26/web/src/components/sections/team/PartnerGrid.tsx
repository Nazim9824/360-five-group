"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import PartnerCard, { type Partner } from "./PartnerCard";
import styles from "./PartnerGrid.module.css";

/** Desktop with a mouse: the only place the hover reveal and the red circle are used. */
const DESKTOP_POINTER = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** Where the circle's centre sits from the pointer: a little up and to the right, as in the reference. */
const OFFSET_X = 14;
const OFFSET_Y = -10;

/**
 * The Associate Partners portrait grid (UI Update 13): four columns on desktop (4 + 4 + 3), three
 * on tablets, two on phones, in the normal page flow.
 *
 * On desktop with a mouse (DESKTOP_POINTER) the cards are minimal until hovered or focused with the
 * keyboard, and one red circle follows the pointer while it is over the grid. The circle belongs to
 * this grid only: it is clipped to it, hidden from screen readers, never takes clicks
 * (pointer-events: none) and the normal pointer stays. It moves with a transform written straight to
 * the element once per animation frame (no React re-render per move), hides when the pointer leaves,
 * the page scrolls the grid away, the window loses focus or the tab is hidden, and all listeners and
 * frames are removed when the grid unmounts. With reduced motion there is no circle.
 * Before JavaScript runs, and on touch screens, tablets and phones, every name is simply shown.
 */
export default function PartnerGrid({ partners, className }: { partners: readonly Partner[]; className?: string }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLSpanElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [follow, setFollow] = useState(false);
  // Transitions start one frame after the desktop mode, so the details do not fade out on load.
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_POINTER);
    const calm = window.matchMedia(REDUCED_MOTION);
    const update = () => {
      setInteractive(desktop.matches);
      setFollow(desktop.matches && !calm.matches);
    };
    update();
    desktop.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      calm.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimate(interactive));
    return () => cancelAnimationFrame(frame);
  }, [interactive]);

  useEffect(() => {
    const area = areaRef.current;
    const circle = circleRef.current;
    if (!follow || !area || !circle) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    let inside = false;
    const place = () => {
      frame = 0;
      const box = area.getBoundingClientRect();
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) return hide(); // scrolled away
      circle.style.translate = `${x - box.left + OFFSET_X}px ${y - box.top + OFFSET_Y}px`;
    };
    const hide = () => {
      inside = false;
      circle.classList.remove(styles.visible!);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      inside = true;
      place();
      circle.classList.add(styles.visible!);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!inside) return enter(event);
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(place);
    };
    const scrolled = () => {
      if (inside && !frame) frame = requestAnimationFrame(place);
    };
    const hidden = () => {
      if (document.hidden) hide();
    };
    area.addEventListener("pointerenter", enter);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      hide();
      area.removeEventListener("pointerenter", enter);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [follow]);

  return (
    <div ref={areaRef} className={cx(styles.area, interactive && styles.interactive, interactive && animate && styles.animate, className)} data-partner-grid="">
      <ol className={styles.grid}>
        {partners.map((p) => (
          <PartnerCard key={p.source} partner={p} focusable={interactive} />
        ))}
      </ol>
      {follow && <span ref={circleRef} className={styles.circle} aria-hidden="true" data-partner-cursor="" />}
    </div>
  );
}
