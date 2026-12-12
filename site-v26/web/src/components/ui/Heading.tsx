import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Heading.module.css";

/** Approved heading styles. The level (h1–h4) is chosen separately, for the page outline. */
export const HEADING_VARIANTS = {
  display: { className: styles.display, opsz: true },
  "page-title": { className: styles.pageTitle, opsz: true },
  section: { className: styles.section, opsz: true },
  "section-inner": { className: styles.sectionInner, opsz: true },
  card: { className: styles.card, opsz: true },
  service: { className: styles.service, opsz: true },
  item: { className: styles.item, opsz: false },
  tile: { className: styles.tile, opsz: true },
  person: { className: styles.person, opsz: true },
} as const;

export type HeadingVariant = keyof typeof HEADING_VARIANTS;
export type HeadingTone = "ink" | "strong" | "white";

type Props = {
  level: 1 | 2 | 3 | 4;
  variant: HeadingVariant;
  /** `ink` #1d232a (default), `strong` #111111, `white` on dark or photo backgrounds. */
  tone?: HeadingTone;
  id?: string;
  className?: string;
  "data-source"?: number;
  children: ReactNode;
};

export default function Heading({ level, variant, tone = "ink", className, children, ...rest }: Props) {
  const Tag = `h${level}` as const;
  const v = HEADING_VARIANTS[variant];
  return (
    <Tag className={cx(styles.heading, v.className, v.opsz && styles.opsz, styles[tone], className)} {...rest}>
      {children}
    </Tag>
  );
}
