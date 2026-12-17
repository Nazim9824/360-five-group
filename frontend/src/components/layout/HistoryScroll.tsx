"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Browser Back and Forward, as on the static site: every step through the history shows its
 * page and scrolls to the section named in the address, or to the top of the page
 * (frontend/tests/reference/static-site/app.js, render(): target.scrollIntoView() or window.scrollTo top).
 * A refresh also lands on the section in the address, as render() does on every load.
 *
 * Without this, the browser restores its saved position before Next.js has drawn the page it
 * returns to, so the position is cut short by the height of the page being left.
 * Renders nothing.
 */
const trim = (path: string) => path.replace(/\/+$/, "") || "/";

/**
 * The element named by the address's #part, or null. A malformed %-escape (for example "#%")
 * makes decodeURIComponent throw; an uncaught error here would stop the whole page, so such a
 * #part is looked up exactly as written instead.
 */
function hashTarget(): HTMLElement | null {
  const raw = window.location.hash.slice(1);
  if (!raw) return null;
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    // keep the #part as written
  }
  return document.getElementById(id);
}

function scrollLikeStaticSite() {
  const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const target = hashTarget();
  if (target) target.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior });
}

export default function HistoryScroll() {
  const pathname = usePathname();
  const drawn = useRef<string | null>(null);
  const waiting = useRef(false);

  // Runs once the page for a new address has been drawn.
  useEffect(() => {
    drawn.current = trim(pathname);
    if (waiting.current) {
      waiting.current = false;
      scrollLikeStaticSite();
    }
  }, [pathname]);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    // On load and refresh the static site also scrolls to the section in the address.
    if (window.location.hash) scrollLikeStaticSite();
    const onHistoryStep = () => {
      // Same page, another section: it is already drawn. Another page: wait until it is.
      if (trim(window.location.pathname) === drawn.current) scrollLikeStaticSite();
      else waiting.current = true;
    };
    window.addEventListener("popstate", onHistoryStep);
    return () => {
      window.removeEventListener("popstate", onHistoryStep);
      window.history.scrollRestoration = previous;
    };
  }, []);

  return null;
}
