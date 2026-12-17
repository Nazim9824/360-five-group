/**
 * Responsive breakpoints of the approved static site (frontend/tests/reference/static-site/styles.css).
 *
 * CSS cannot read custom properties inside @media, so the numbers are written in each
 * stylesheet; this list is the single reference for them. tests/unit/design-tokens.spec.ts
 * checks that every @media width used by the design system is one the static site uses.
 *
 * "max" means the rule applies at this width and below.
 */
export const BREAKPOINTS = {
  /** Footer link groups get more room. */
  desktopNarrow: { max: 1180 },
  /** Base type scale and gutter step down (tokens.css). */
  laptop: { max: 1080 },
  /** Four-column service cards: three-line title room between these widths. */
  fourColumnTight: { min: 1024, max: 1199 },
  /** Four columns become two. */
  tablet: { max: 1023 },
  /** Two-column layouts stack; banners shade evenly. */
  tabletPortrait: { max: 900 },
  /** Phone layouts: one column, compact menu, smaller text. */
  phone: { max: 760 },
  /** Footer phone layout. */
  phoneFooter: { max: 600 },
  /** Associate-partner cards become one column; tiles get less padding. */
  phoneSmall: { max: 480 },
  /** Buttons stack full width; gutter 17px. */
  phoneNarrow: { max: 430 },
  /** Smallest phones: service-card title room. */
  phoneSmallest: { max: 380 },
  /** Gutter 15px. */
  phoneTiny: { max: 370 },
} as const;

/** The widths every design step is reviewed at (also the Playwright projects). */
export const REVIEW_WIDTHS = [1440, 1024, 768, 390, 360] as const;
