import type { Page } from "@playwright/test";

/*
 * Approved design changes made after the migration (branch work/nextjs-ui-redesign).
 *
 * The migration tests compare the Next.js site with the approved static site (frontend/tests/reference/static-site,
 * served unchanged). For each design change the owner has asked for, the same change is applied
 * here to the static page in the browser before it is compared, so every other part keeps being
 * checked against the static site. The static files themselves are never changed.
 *
 * Add one entry per change, with its name and what it removes or restyles. A part that is redesigned
 * (not just removed) has no static reference any more: it is listed in REDESIGNED below, left out
 * of the static comparisons, and checked by its own tests instead.
 */
const MENU_ICON =
  '<path d="M21 5.25H14C13.59 5.25 13.25 4.91 13.25 4.5C13.25 4.09 13.59 3.75 14 3.75H21C21.41 3.75 21.75 4.09 21.75 4.5C21.75 4.91 21.41 5.25 21 5.25Z"></path>' +
  '<path d="M21 10.25H14C13.59 10.25 13.25 9.91 13.25 9.5C13.25 9.09 13.59 8.75 14 8.75H21C21.41 8.75 21.75 9.09 21.75 9.5C21.75 9.91 21.41 10.25 21 10.25Z"></path>' +
  '<path d="M21 15.25H3C2.59 15.25 2.25 14.91 2.25 14.5C2.25 14.09 2.59 13.75 3 13.75H21C21.41 13.75 21.75 14.09 21.75 14.5C21.75 14.91 21.41 15.25 21 15.25Z"></path>' +
  '<path d="M21 20.25H3C2.59 20.25 2.25 19.91 2.25 19.5C2.25 19.09 2.59 18.75 3 18.75H21C21.41 18.75 21.75 19.09 21.75 19.5C21.75 19.91 21.41 20.25 21 20.25Z"></path>' +
  '<path d="M7.92 10.75H5.08C3.54 10.75 2.75 9.97 2.75 8.42V5.58C2.75 4.04 3.53 3.25 5.08 3.25H7.93C9.47 3.25 10.26 4.03 10.26 5.58V8.43C10.25 9.97 9.47 10.75 7.92 10.75ZM5.08 4.75C4.37 4.75 4.25 4.87 4.25 5.58V8.43C4.25 9.14 4.37 9.26 5.08 9.26H7.93C8.64 9.26 8.76 9.14 8.76 8.43V5.58C8.76 4.87 8.64 4.75 7.93 4.75H5.08Z"></path>';
const ARROW_UP =
  '<path d="M18.0701 10.3199C17.8801 10.3199 17.6901 10.2499 17.5401 10.0999L12.0001 4.55994L6.46012 10.0999C6.17012 10.3899 5.69012 10.3899 5.40012 10.0999C5.11012 9.80994 5.11012 9.32994 5.40012 9.03994L11.4701 2.96994C11.7601 2.67994 12.2401 2.67994 12.5301 2.96994L18.6001 9.03994C18.8901 9.32994 18.8901 9.80994 18.6001 10.0999C18.4601 10.2499 18.2601 10.3199 18.0701 10.3199Z"></path>' +
  '<path d="M12 21.2499C11.59 21.2499 11.25 20.9099 11.25 20.4999V3.66992C11.25 3.25992 11.59 2.91992 12 2.91992C12.41 2.91992 12.75 3.25992 12.75 3.66992V20.4999C12.75 20.9099 12.41 21.2499 12 21.2499Z"></path>';
const LINK_ARROW =
  '<path d="M14.4301 18.8201C14.2401 18.8201 14.0501 18.7501 13.9001 18.6001C13.6101 18.3101 13.6101 17.8301 13.9001 17.5401L19.4401 12.0001L13.9001 6.46012C13.6101 6.17012 13.6101 5.69012 13.9001 5.40012C14.1901 5.11012 14.6701 5.11012 14.9601 5.40012L21.0301 11.4701C21.3201 11.7601 21.3201 12.2401 21.0301 12.5301L14.9601 18.6001C14.8101 18.7501 14.6201 18.8201 14.4301 18.8201Z"></path>' +
  '<path d="M20.33 12.75H3.5C3.09 12.75 2.75 12.41 2.75 12C2.75 11.59 3.09 11.25 3.5 11.25H20.33C20.74 11.25 21.08 11.59 21.08 12C21.08 12.41 20.74 12.75 20.33 12.75Z"></path>';

type Change = { name: string; remove: string[]; css: string; svg?: { from: string; viewBox: string; html: string }; content?: { sel: string; html: string } };

const CHANGES: Change[] = [
  {
    // UI Update 01: the Services intro card (kicker, title, text and "Services" link) is removed
    // from the Services menu. It was shown only in the phone menu. Its approved text is kept in
    // src/data/navigation.ts (MEGA_MENU) for the Services section redesign.
    name: "UI Update 01: Services menu intro card removed",
    remove: [".site-header .mega-intro"],
    // Without the card, the space above the first service row is closed.
    css: "@media (max-width:760px) { .site-header .mega-cards { padding-top:0; } }",
  },
  {
    // UI Update 03: the diagonal arrow (buttons, homepage service cards, Services menu cards) is
    // replaced by the owner's arrow-right icon, a filled shape in the same colour and size.
    name: "UI Update 03: owner's arrow-right icon",
    remove: [],
    svg: { from: "M4 12 12 4M5 4h7v7", viewBox: "0 0 24 24", html: LINK_ARROW },
    css:
      ".inline-arrow { fill:currentColor; stroke:none; stroke-width:1px; stroke-linecap:butt; stroke-linejoin:miter; }" +
      ".hx-svc-arrow { fill:#111111; stroke:none; stroke-width:1px; stroke-linecap:butt; stroke-linejoin:miter; }" +
      ".mega-card-arrow svg { fill:#ffffff; stroke:none; stroke-width:1px; stroke-linecap:butt; stroke-linejoin:miter; }" +
      "@media (max-width:760px) { .mega-card-arrow svg { fill:currentColor; } }",
  },
  {
    // UI Update 05: the header logo is scaled to the reference's visual height (artwork about 61px
    // tall on desktop, 48px on tablets and phones), same file and proportions; the desktop header
    // is taller so the logo has room above and below.
    name: "UI Update 05: larger header logo",
    remove: [],
    css:
      ".logo img { width:78px; height:64px; } .nav { min-height:94px; }" +
      'body:has(main[data-page="home"]) .nav { min-height:88px; }' +
      "@media (max-width:1023px) { .logo img { width:61px; height:50px; } .nav { min-height:78px; }" +
      ' body:has(main[data-page="home"]) .nav { min-height:66px; } }' +
      "@media (max-width:760px) { .nav { min-height:68px; } }" +
      "@media (max-width:370px) { .nav { min-height:64px; } }",
  },
  {
    // UI Update 07: the phone menu button shows the owner's menu icon instead of three dots
    // (same size and colour; the close icon is unchanged).
    name: "UI Update 07: phone menu icon",
    remove: [],
    css: "",
    content: { sel: ".mobile-icon-open", html: MENU_ICON },
  },
  {
    // UI Update 08: the footer back-to-top button shows the owner's arrow-up icon (filled, same size).
    name: "UI Update 08: back-to-top arrow-up icon",
    remove: [],
    svg: { from: "M12 19V5M5.5 11.5 12 5l6.5 6.5", viewBox: "0 0 24 24", html: ARROW_UP },
    css: ".footer-totop svg { fill:currentColor; stroke:none; stroke-width:1px; stroke-linecap:butt; stroke-linejoin:miter; }",
  },
  {
    // UI Update 09: the back-to-top button keeps its light border on hover (no black outline).
    name: "UI Update 09: back-to-top hover border",
    remove: [],
    css: ".footer-totop:hover { border-color:var(--footer-border); }",
  },
  {
    // UI Update 11: the header accent is the brand red: the current page link (and its underline)
    // and link hover in red, the Contact Us button red, deeper red on hover. Header only.
    name: "UI Update 11: red header accent",
    remove: [],
    css:
      '.site-header nav > a:not(.btn):hover, .site-header .menu summary:hover, .site-header nav a[aria-current="page"]:not(.btn) { color:#D71920; }' +
      ".site-header nav .btn { border-color:#D71920; background:#D71920; }" +
      ".site-header nav .btn:hover { border-color:#A80D16; background:#A80D16; }",
  },
  {
    // UI Update 12: the header Contact Us and the Contact page Email button turn black on hover with
    // a 0.2s fade; the Email button is brand red, and its arrow slides 4px to the right on hover.
    name: "UI Update 12: red Email button, black CTA hover",
    remove: [],
    css:
      ".site-header nav .btn { transition:background .2s ease, border-color .2s ease; }" +
      ".site-header nav .btn:hover { border-color:#111111; background:#111111; }" +
      ".contact-addresses ~ p .btn { border-color:#D71920; background:#D71920; transition:background .2s ease, border-color .2s ease; }" +
      ".contact-addresses ~ p .btn:hover { border-color:#111111; background:#111111; }" +
      ".contact-addresses ~ p .btn svg { transition:transform .2s ease; }" +
      ".contact-addresses ~ p .btn:hover svg { transform:translateX(4px); }",
  },
  {
    // UI Update 13c: the Our Team Associate Partners closing paragraph (below the partner grid) runs
    // the full width of the container instead of stopping at 68 characters.
    name: "UI Update 13c: full-width partners closing paragraph",
    remove: [],
    css: 'main[data-page="team"] .section.soft > .wrap > ol.details ~ p { max-width:none; }',
  },
  {
    // UI Update 16: the footer curtain reveal, the same rules as src/styles/base.css. The attribute
    // is switched on below (footerReveal) under the same conditions as FooterReveal.tsx.
    name: "UI Update 16: footer curtain reveal",
    remove: [],
    css:
      "html[data-footer-reveal] body > main { position:relative; z-index:1; }" +
      ":where(html[data-footer-reveal] body > main) { background-color:#fff; }" +
      "html[data-footer-reveal] body > footer { position:sticky; bottom:0; z-index:0; }",
  },
  {
    // UI Update 15: the Contact Us office cards are near-black with white text, 16px corners and
    // more padding, with the owner's location pin (28px, 20px below it) above each heading; with a
    // mouse, the hovered card turns brand red in 0.22s. The pin's space stands in for the icon here
    // (the icon itself is checked in contact-offices.spec.ts).
    name: "UI Update 15: black office cards with location pin, red hover",
    remove: [],
    css:
      'main[data-page="contact"] .contact-addresses .tile, main[data-page="contact"] .contact-addresses .tile:first-child { padding:36px 32px; border:0; border-radius:16px; color:#ffffff; background:#111111; }' +
      'main[data-page="contact"] .contact-addresses .tile::before { content:""; display:block; width:28px; height:28px; margin:0 0 20px; }' +
      'main[data-page="contact"] .contact-addresses .tile h3, main[data-page="contact"] .contact-addresses .tile p { color:#ffffff; }' +
      '@media (hover:hover) { main[data-page="contact"] .contact-addresses .tile { transition:background-color .22s ease; } main[data-page="contact"] .contact-addresses .tile:hover { background:#D71920; } }' +
      '@media (max-width:760px) { main[data-page="contact"] .contact-addresses .tile, main[data-page="contact"] .contact-addresses .tile:first-child { padding:28px 24px; } }',
  },
  {
    // UI Update 22: the Regional Presence fluid hover wave. With a mouse, each country card holds the
    // wave layer clipped to its corners, behind its text and arrow: the card becomes the layer's
    // stacking box (position, isolation, overflow) and its contents sit above it. Sizes, places and
    // colours are unchanged; the wave itself is checked in presence-wave.spec.ts.
    name: "UI Update 22: Regional Presence fluid hover wave",
    remove: [],
    css: "@media (hover:hover) { .hx-node { position:relative; isolation:isolate; overflow:hidden; } .hx-node > * { position:relative; } }",
  },
];

/** Applies every approved change to a static-site page. Call before the page's first goto. */
export async function applyApprovedChanges(page: Page) {
  await page.addInitScript((changes: Change[]) => {
    // Replaces an icon in a tree (the page, or a <template> the static script copies pages from).
    const swap = (root: ParentNode) => {
      for (const c of changes) {
        if (!c.svg) continue;
        root.querySelectorAll(`svg path[d="${c.svg.from}"]`).forEach((path) => {
          const svg = path.closest("svg")!;
          svg.setAttribute("viewBox", c.svg!.viewBox);
          svg.innerHTML = c.svg!.html;
        });
      }
    };
    // The styles go in as soon as <body> starts (the <head> and its stylesheet are complete by
    // then), before the static script lays out the page and scrolls to a section.
    const styles = () => {
      for (const c of changes) {
        if (!document.querySelector(`style[data-approved-change="${c.name}"]`)) {
          const style = document.createElement("style");
          style.dataset.approvedChange = c.name;
          style.textContent = c.css;
          document.head.append(style);
        }
      }
    };
    const apply = () => {
      styles();
      for (const c of changes) for (const sel of c.remove) document.querySelectorAll(sel).forEach((e) => e.remove());
      for (const c of changes) if (c.content) document.querySelectorAll(c.content.sel).forEach((e) => (e.innerHTML = c.content!.html));
      swap(document);
      document.querySelectorAll("template").forEach((t) => swap(t.content));
    };
    // Content the static script adds later (copied from its templates) is changed as it arrives.
    new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => {
        if (n instanceof HTMLBodyElement) styles();
        if (n instanceof Element) swap(n.parentNode ?? n);
      });
    }).observe(document, { childList: true, subtree: true });
    // UI Update 16: the footer curtain reveal is on under the same conditions as FooterReveal.tsx
    // (desktop with a mouse, no reduced motion, the whole footer fits below the header).
    const footerReveal = () => {
      const footer = document.querySelector<HTMLElement>("body > footer");
      const header = document.querySelector<HTMLElement>("body > header");
      if (!footer) return;
      const on =
        matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        footer.offsetHeight <= innerHeight - (header?.offsetHeight ?? 0);
      if (on) document.documentElement.dataset.footerReveal = "";
      else delete document.documentElement.dataset.footerReveal;
    };
    const start = () => {
      apply();
      const footer = document.querySelector("body > footer");
      const header = document.querySelector("body > header");
      if (!footer) return;
      // The same triggers as FooterReveal.tsx, so both pages switch at the same moment.
      const observer = new ResizeObserver(footerReveal);
      observer.observe(footer);
      if (header) observer.observe(header);
      addEventListener("resize", footerReveal);
      matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").addEventListener("change", footerReveal);
      matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", footerReveal);
      footerReveal();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
  }, CHANGES);
}

/**
 * Redesigned parts, compared with the static site no more. Each has its own tests.
 * - UI Update 02: the Our Team header is the red tile banner (title only, white) with the three
 *   paragraphs below it on the light background; tested in team-banner.spec.ts. The rest of the
 *   page is still compared with the static site, measured from the top of the leadership section.
 */
export const REDESIGNED = {
  teamHeader: "UI Update 02: Our Team header banner",
  teamLeadership: "Approved connected full-width leadership portrait banners",
  /**
   * UI Update 04: the homepage About Us section is a scroll-driven picture reveal, with the promise
   * statement below it (no side card); tested in about-scroll.spec.ts. The sections below it are
   * still compared with the static site, measured from the top of the Services section.
   */
  homeAbout: "UI Update 04: homepage About Us scroll reveal",
  /**
   * UI Update 09: the phone menu (760px and narrower) is a compact floating panel with the owner's
   * icons; tested in phone-menu.spec.ts. The closed header (bar, logo, menu button) and the
   * desktop and tablet navigation are still compared with the static site.
   */
  phoneMenu: "UI Update 09: floating phone menu",
  /**
   * UI Update 10, then UI Update 21: the homepage Vision and Mission section is full width on the
   * owner's red pixel background, with two white staggered cards (the owner's icons) revealed with the
   * scroll on desktop; tested in home-belief-values.spec.ts. Their words, and the Core Values section
   * below, are still compared with the static site.
   */
  homeBelief: "UI Update 21: Vision and Mission staggered cards on the red pixel background",
  /**
   * The three Core Values illustrations use the supplied scroll-growing SVG animation; the section
   * content, dimensions, order and spacing remain unchanged. Tested in home-belief-values.spec.ts.
   */
  homeValues: "Core Values scroll-growing illustrations",
  /**
   * UI Update 13: the Our Team Associate Partners list is a portrait grid with a hover reveal and a
   * red circle that follows the pointer (desktop with a mouse); tested in team-partners.spec.ts.
   * The section's title and paragraphs are still compared with the static site.
   */
  teamPartners: "UI Update 13: Associate Partners portrait grid",
  /**
   * UI Update 17: the Services closing call to action is a near-black banner with the approved
   * sentence large and centred, a red marker drawn with the scroll and a red Contact Us button;
   * tested in services-cta.spec.ts. Every Services section above it is still compared with the
   * static site.
   */
  servicesClose: "UI Update 17: Services closing banner with a scroll-drawn red marker",
  /**
   * UI Update 18: the seven Services page sections are white panels with the text beside a 4:3
   * picture (a grey placeholder until pictures are approved), alternating sides, with plain bullet
   * points; tested in services-details.spec.ts. Their approved text is still checked in
   * services-page.spec.ts and integration.spec.ts.
   */
  servicesDetails: "Services carousel: seven complete centered cards, drag/swipe, pagination and stable anchors",
  /**
   * UI Update 20: the Contact Us content below the banner is an editorial layout on white (company
   * name with the Email button, four contact columns, the approved homepage statement in two tones,
   * three square picture places); tested in contact-details.spec.ts, which checks every approved
   * address line, the email address and the website link. The banner is still compared with the
   * static site.
   */
  contactDetails: "UI Update 20: Contact Us editorial layout",
  /**
   * UI Update 23 and the approved roadmap refinement: six outlined circles retain their approved
   * country names and responsive layout; each circle has an independent solid red fill on hover,
   * keyboard focus and touch toggle. Tested in roadmap-names.spec.ts. The heading and objective
   * paragraph remain unchanged; the rest of Regional Presence is still compared with the static site.
   */
  homeRoadmap: "Approved Expansion Roadmap country circles with independent solid fill",
} as const;

/** Pictures an approved change added to a page (file and alt text), with the approved file. */
export const ADDED_IMAGES: Record<string, { file: string; alt: string; staticPath: null }[]> = {
  // UI Update 04: the owner's temporary About Us picture (no static counterpart; decorative).
  home: [{ file: "about-temporary.webp", alt: "", staticPath: null }],
};

/** Background images an approved change added to a page, and the approved file each one is. */
export const ADDED_BACKGROUNDS: Record<string, { file: string; staticPath: string }[]> = {
  team: [
    { file: "contact-banner.webp", staticPath: "/assets/banners/contact-banner.webp" },
    { file: "leadership-michele.webp", staticPath: "" },
    { file: "leadership-babulal.webp", staticPath: "" },
  ], // UI Update 02
  // UI Update 21: the owner's red pixel background for Vision and Mission (new; no static file).
  home: [{ file: "belief-pixels.webp", staticPath: "" }],
};

/**
 * Icons an approved change added to every page, identified by the start of their first path (the
 * owner's files, paths unchanged). UI Update 09: the four phone-menu icons (home-06, work,
 * user-multiple-02, sms); hidden on wider screens.
 */
export const ADDED_ICONS: string[] = [
  "M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749",
  "M9 21H15C17.8089 21 19.2134 21 20.2223 20.3259",
  "M18.5 7C18.5 9.20914 16.7091 11 14.5 11",
  "M17 20.5H7C4 20.5 2 19 2 15.5V8.5",
];

/**
 * Icons an approved change added to one page only (same identification as ADDED_ICONS).
 * UI Update 10: the homepage Vision (view.svg) and Mission (target-02.svg) card icons.
 * UI Update 15: the Contact Us office card pins (one per card, so listed three times).
 */
export const ADDED_PAGE_ICONS: Record<string, string[]> = {
  home: ["M21.544 11.045C21.848 11.4713 22 11.6845 22 12", "M17 12C17 14.7614 14.7614 17 12 17"],
  // (UI Update 15's location pins on the Contact Us office cards went with the cards in UI Update 20.)
};
