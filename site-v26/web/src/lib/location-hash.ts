"use client";

import { useSyncExternalStore } from "react";

/**
 * The address's #part (e.g. "#market-entry"), kept up to date in the browser.
 * The static site re-rendered on every hash change; here a page change re-renders by itself,
 * but a link to another section of the same page changes only the #part. Next.js updates the
 * address shortly after the click, without a "hashchange" event, so after any click the
 * value is read again a few times. "" on the server and during the first render.
 */
function subscribe(onChange: () => void) {
  const timers = new Set<number>();
  const recheck = () => {
    for (const delay of [0, 50, 250]) {
      const id = window.setTimeout(() => {
        timers.delete(id);
        onChange();
      }, delay);
      timers.add(id);
    }
  };
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", recheck);
  document.addEventListener("click", recheck, true);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", recheck);
    document.removeEventListener("click", recheck, true);
    for (const id of timers) window.clearTimeout(id);
  };
}

export function useLocationHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash, () => "");
}

/** Sent by the skip link: the header closes its menus (static app.js, skip-link handler). */
export const CLOSE_MENUS_EVENT = "site:close-menus";
