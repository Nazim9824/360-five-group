"use client";

import { useEffect } from "react";

/** Desktop with a mouse, as for the Associate Partners pointer (UI Update 13). */
const DESKTOP = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Footer curtain reveal (UI Update 16), shared by every page. The effect itself is CSS
 * (base.css, `html[data-footer-reveal]`): the page content is an opaque layer above the footer,
 * and the footer, in its usual place after the content, is held to the bottom of the window
 * (`position: sticky; bottom: 0`), so the last screen of scroll uncovers it, tied directly to
 * the scroll position. The footer keeps its own height in the page, so nothing has to be kept
 * in step with it and there is no space below it.
 *
 * This component only decides whether the effect is on, and adds or removes the attribute on
 * <html> (no React state, nothing re-rendered): desktop with a mouse, no reduced-motion setting,
 * and the whole footer fits below the sticky header. Otherwise the footer scrolls normally.
 * It also brings a footer link into full view when it gets keyboard focus while still covered.
 */
export default function FooterReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const footer = document.querySelector<HTMLElement>("body > footer");
    const header = document.querySelector<HTMLElement>("body > header");
    if (!footer) return;
    const desktop = window.matchMedia(DESKTOP);
    const reduced = window.matchMedia(REDUCED_MOTION);
    let on = false;

    const update = () => {
      const fits = footer.offsetHeight <= window.innerHeight - (header?.offsetHeight ?? 0);
      const next = desktop.matches && !reduced.matches && fits;
      if (next === on) return;
      on = next;
      if (on) root.dataset.footerReveal = "";
      else delete root.dataset.footerReveal;
    };

    // Keyboard focus on a footer link that the page still covers: scroll to the end, where the
    // whole footer shows. (Mouse clicks are left alone: they only reach uncovered links.)
    const onFocus = (event: FocusEvent) => {
      if (!on || !(event.target instanceof Element) || !event.target.matches(":focus-visible")) return;
      const main = document.querySelector("body > main");
      if (main && main.getBoundingClientRect().bottom > footer.getBoundingClientRect().top + 1) {
        window.scrollTo({ top: root.scrollHeight, behavior: "instant" });
      }
    };

    const observer = new ResizeObserver(update);
    observer.observe(footer);
    if (header) observer.observe(header);
    window.addEventListener("resize", update);
    desktop.addEventListener("change", update);
    reduced.addEventListener("change", update);
    footer.addEventListener("focusin", onFocus);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      desktop.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
      footer.removeEventListener("focusin", onFocus);
      delete root.dataset.footerReveal;
    };
  }, []);
  return null;
}
