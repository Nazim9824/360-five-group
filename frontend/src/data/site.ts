/**
 * Site-wide approved content.
 * Source of truth: the client Word document (docs/content/source/).
 * Strings are copied character-for-character from the approved static site
 * (frontend/tests/reference/static-site/index.html). Do not reword, correct or extend them here.
 */
export const SITE = {
  name: "360 Five Group",
  legalName: "360 Five Group Pte. Ltd.",
  /** Browser tab title pattern used by the static site: "360 Five Group | <page>". */
  titleSeparator: " | ",
} as const;
