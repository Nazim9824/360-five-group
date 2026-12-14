import type { Page } from "@playwright/test";

/*
 * Approved design changes made after the migration (branch work/nextjs-ui-redesign).
 *
 * The migration tests compare the Next.js site with the approved static site (site-v26/public,
 * served unchanged). For each design change the owner has asked for, the same change is applied
 * here to the static page in the browser before it is compared, so every other part keeps being
 * checked against the static site. The static files themselves are never changed.
 *
 * Add one entry per change, with its name and what it removes or restyles.
 */
const CHANGES = [
  {
    // UI Update 01: the Services intro card (kicker, title, text and "Services" link) is removed
    // from the Services menu. It was shown only in the phone menu. Its approved text is kept in
    // src/content/navigation.ts (MEGA_MENU) for the Services section redesign.
    name: "UI Update 01: Services menu intro card removed",
    remove: [".site-header .mega-intro"],
    // Without the card, the space above the first service row is closed.
    css: "@media (max-width:760px) { .site-header .mega-cards { padding-top:0; } }",
  },
] as const;

/** Applies every approved change to a static-site page. Call before the page's first goto. */
export async function applyApprovedChanges(page: Page) {
  await page.addInitScript((changes) => {
    const apply = () => {
      for (const c of changes) {
        for (const sel of c.remove) document.querySelectorAll(sel).forEach((e) => e.remove());
        if (!document.querySelector(`style[data-approved-change="${c.name}"]`)) {
          const style = document.createElement("style");
          style.dataset.approvedChange = c.name;
          style.textContent = c.css;
          document.head.append(style);
        }
      }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply, { once: true });
    else apply();
  }, CHANGES as unknown as { name: string; remove: string[]; css: string }[]);
}
