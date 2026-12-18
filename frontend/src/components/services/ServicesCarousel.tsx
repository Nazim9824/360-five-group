"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Heading from "@/components/ui/Heading";
import { SERVICES } from "@/data/services";
import { SERVICE_DETAILS } from "@/data/services-page";
import { useLocationHash } from "@/lib/location-hash";
import ServiceDetail from "./ServiceDetail";
import ServiceDragCursor from "./ServiceDragCursor";
import styles from "./ServicesCarousel.module.css";

const entries = SERVICES.map(service => {
  const detail = SERVICE_DETAILS.find(d => d.key === service.key);
  if (!detail) throw new Error(`No content for service "${service.key}"`);
  return { service, detail };
});
const clampIndex = (index: number) => Math.max(0, Math.min(entries.length - 1, index));

export default function ServicesCarousel() {
  const areaRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startX: number; startScroll: number } | null>(null);
  const [active, setActive] = useState(0);
  const hash = useLocationHash();
  const cards = useCallback(() => Array.from(trackRef.current?.querySelectorAll<HTMLElement>("[data-service-card]") ?? []), []);
  const centerFor = useCallback((card: HTMLElement) => {
    const track = trackRef.current!;
    const r = card.getBoundingClientRect(), t = track.getBoundingClientRect();
    return track.scrollLeft + r.left + r.width / 2 - t.left - track.clientWidth / 2;
  }, []);
  const nearest = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    return cards().reduce((best, card, index, all) =>
      Math.abs(centerFor(card) - track.scrollLeft) < Math.abs(centerFor(all[best]!) - track.scrollLeft) ? index : best, 0);
  }, [cards, centerFor]);
  const goTo = useCallback((index: number, instant = false) => {
    const track = trackRef.current;
    const card = cards()[clampIndex(index)];
    if (!track || !card) return;
    track.scrollTo({ left:centerFor(card), behavior:instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [cards, centerFor]);

  // Direct, homepage and menu service URLs all point at the original card IDs.
  useEffect(() => {
    const index = entries.findIndex(({ service }) => hash === `#${service.key}`);
    if (index < 0) return;
    const frame = requestAnimationFrame(() => { goTo(index, true); setActive(index); });
    return () => cancelAnimationFrame(frame);
  }, [hash, goTo]);

  useEffect(() => {
    const followLink = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== "/services/") return;
      const index = entries.findIndex(({ service }) => url.hash === `#${service.key}`);
      if (index >= 0 && location.hash === url.hash) requestAnimationFrame(() => goTo(index, true));
    };
    document.addEventListener("click", followLink);
    return () => document.removeEventListener("click", followLink);
  }, [goTo]);

  const onScroll = () => setActive(nearest());
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !event.isPrimary) return;
    const track = event.currentTarget;
    drag.current = { id:event.pointerId, startX:event.clientX, startScroll:track.scrollLeft };
    track.dataset.dragging = "";
    track.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    event.currentTarget.scrollLeft = current.startScroll + current.startX - event.clientX;
  };
  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== event.pointerId) return;
    const target = nearest();
    drag.current = null;
    const track = event.currentTarget;
    delete track.dataset.dragging;
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
    goTo(target);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const index = event.key === "ArrowRight" ? active + 1 : event.key === "ArrowLeft" ? active - 1 :
      event.key === "Home" ? 0 : event.key === "End" ? entries.length - 1 : null;
    if (index === null) return;
    event.preventDefault();
    goTo(index);
  };

  return (
    <section className={styles.section} aria-labelledby="services-carousel-title" data-services-carousel="">
      <div className="wrap">
        <Heading level={2} variant="section-inner" tone="white" id="services-carousel-title">Services</Heading>
      </div>
      <div ref={areaRef} className={styles.area}>
        <div ref={trackRef} className={styles.track} tabIndex={0} aria-label="Services carousel" role="group"
          data-service-track="" onScroll={onScroll} onKeyDown={onKeyDown}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={finishDrag}
          onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
          {entries.map(({ service, detail }, i) => (
            <ServiceDetail key={service.key} detail={detail} heading={{ source:service.source, text:service.name }} active={active === i} />
          ))}
        </div>
        <ServiceDragCursor areaRef={areaRef} />
      </div>
      <div className={styles.pagination} role="group" aria-label="Choose a service" onKeyDown={onKeyDown}>
        {entries.map(({ service }, i) => (
          <button type="button" key={service.key} className={styles.indicator} aria-label={service.name}
            aria-current={active === i ? "true" : undefined} aria-controls={service.key} onClick={() => goTo(i)} />
        ))}
      </div>
    </section>
  );
}
