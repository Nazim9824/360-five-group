import type { Page } from "@playwright/test";

/*
 * Approved design changes made after the migration (branch work/nextjs-ui-redesign).
 *
 * The migration tests compare the Next.js site with the approved static site (site-v26/public,
 * served unchanged). For each design change the owner has asked for, the same change is applied
 * here to the static page in the browser before it is compared, so every other part keeps being
 * checked against the static site. The static files themselves are never changed.
 *
 * Add one entry per change, with its name and what it removes or restyles. A part that is redesigned
 * (not just removed) has no static reference any more: it is listed in REDESIGNED below, left out
 * of the static comparisons, and checked by its own tests instead.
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

/**
 * Redesigned parts, compared with the static site no more. Each has its own tests.
 * - UI Update 02: the Our Team header is the red tile banner (title only, white) with the three
 *   paragraphs below it on the light background; tested in team-banner.spec.ts. The rest of the
 *   page is still compared with the static site, measured from the top of the leadership section.
 */
export const REDESIGNED = {
  teamHeader: "UI Update 02: Our Team header banner",
} as const;

/** Background images an approved change added to a page, and the approved file each one is. */
export const ADDED_BACKGROUNDS: Record<string, { file: string; staticPath: string }[]> = {
  team: [{ file: "contact-banner.webp", staticPath: "/assets/banners/contact-banner.webp" }], // UI Update 02
};
