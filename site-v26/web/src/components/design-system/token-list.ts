/**
 * Tokens shown on the reference page, with their values as written in
 * src/styles/tokens.css (tests/unit/design-tokens.spec.ts keeps the two in step).
 */
export const COLOUR_GROUPS = [
  {
    title: "Text and ink",
    tokens: [
      ["--hx-ink", "#1d232a"],
      ["--color-ink-strong", "#111111"],
      ["--hx-text", "#4a515a"],
      ["--hx-muted", "#6c737b"],
      ["--color-grey-text", "#666666"],
      ["--color-on-dark-muted", "#b3b3b3"],
      ["--color-on-image-soft", "#fafafa"],
    ],
  },
  {
    title: "Surfaces",
    tokens: [
      ["--hx-bg", "#fbfaf7"],
      ["--hx-surface", "#ffffff"],
      ["--color-card", "#F5F5F3"],
      ["--color-card-hover", "#efefec"],
      ["--hx-sky", "#e8eef3"],
      ["--hx-sage", "#e9eee9"],
      ["--hx-sand", "#f3efe8"],
      ["--color-band", "#080808"],
    ],
  },
  {
    title: "Accent",
    tokens: [
      ["--hx-accent", "#3d5a73"],
      ["--hx-accent-hover", "#2f4a61"],
      ["--hx-accent-soft", "#dbe4ec"],
    ],
  },
  {
    title: "Brand reds",
    tokens: [
      ["--color-red", "#D71920"],
      ["--color-red-deep", "#A80D16"],
      ["--color-red-bright", "#EF5B62"],
      ["--color-pink", "#FFB7BB"],
      ["--color-pink-pale", "#FCE0EA"],
      ["--color-hero-fallback", "#9d0205"],
      ["--color-presence-fallback", "#d91f1f"],
    ],
  },
  {
    title: "Lines",
    tokens: [
      ["--hx-line", "#e4e1db"],
      ["--color-border-soft", "#e5e5e5"],
      ["--color-tile-sky-border", "#d3dde6"],
    ],
  },
] as const;

export const SPACE_TOKENS = [
  ["--space-1", "8px"],
  ["--space-2", "12px"],
  ["--space-3", "16px"],
  ["--space-4", "24px"],
  ["--space-5", "32px"],
  ["--space-6", "48px"],
  ["--space-7", "64px"],
  ["--space-8", "96px"],
] as const;

export const LAYOUT_TOKENS = [
  ["--section-y", "clamp(64px, 8vw, 120px)", "Section padding (top and bottom)"],
  ["--section-y-band", "clamp(56px, 6.1vw, 88px)", "Core Values band padding"],
  ["--pad-card-lg", "clamp(28px, 4vw, 56px)", "Large card padding"],
  ["--pad-card-md", "clamp(28px, 3.4vw, 44px)", "Medium card padding"],
  ["--pad-card-sm", "clamp(20px, 1.8vw, 26px)", "Service card padding"],
  ["--hx-content", "1240px", "Content width (maximum)"],
  ["--gutter", "clamp(20px, 5vw, 72px) → 32px → 22px → 17px → 15px", "Page gutter, by screen width"],
] as const;

export const RADIUS_TOKENS = [
  ["--radius-photo", "6px"],
  ["--radius-card", "12px"],
  ["--radius-panel", "16px"],
  ["--radius-pill", "999px"],
] as const;
