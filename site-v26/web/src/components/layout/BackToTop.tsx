"use client";

import { FOOTER } from "@/content/navigation";
import styles from "./SiteFooter.module.css";

/**
 * Footer back-to-top button, always shown (as on the static site). It jumps straight to the
 * top (no smooth scroll) and moves keyboard focus to the header logo (static app.js).
 */
export default function BackToTop() {
  const onClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.querySelector<HTMLElement>("[data-site-logo]")?.focus({ preventScroll: true });
  };
  return (
    <button className={styles.totop} type="button" data-back-to-top aria-label={FOOTER.backToTop} onClick={onClick}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
      </svg>
    </button>
  );
}
