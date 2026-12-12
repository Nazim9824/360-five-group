"use client";

import type { MouseEvent } from "react";
import { CLOSE_MENUS_EVENT } from "@/lib/location-hash";

/**
 * Same markup and behaviour as the static site's skip link: closes any open menu, then moves
 * focus to <main id="main" tabIndex={-1}> without adding "#main" to the address.
 * Without JavaScript it still works as a plain link to #main.
 */
export default function SkipLink() {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const main = document.getElementById("main");
    if (!main) return;
    event.preventDefault();
    window.dispatchEvent(new Event(CLOSE_MENUS_EVENT));
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  };
  return (
    <a className="skip" href="#main" onClick={onClick}>
      Skip to content
    </a>
  );
}
