import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Text.module.css";

export const TEXT_VARIANTS = {
  lede: styles.lede,
  "lede-page": styles.ledePage,
  lead: styles.lead,
  intro: styles.intro,
  large: styles.large,
  medium: styles.medium,
  contact: styles.contact,
  relaxed: styles.relaxed,
  regular: styles.regular,
  promise: styles.promise,
} as const;

export const TEXT_TONES = {
  body: styles.body,
  ink: styles.ink,
  strong: styles.strong,
  grey: styles.grey,
  soft: styles.soft,
  white: styles.white,
  "on-dark-muted": styles.onDarkMuted,
} as const;

export type TextVariant = keyof typeof TEXT_VARIANTS;
export type TextTone = keyof typeof TEXT_TONES;

type Props = {
  variant: TextVariant;
  /** `body` #4a515a (default). Use `soft` or `white` on photos, `on-dark-muted` on the black band. */
  tone?: TextTone;
  as?: "p" | "span" | "div";
  /** Keep the line breaks written in the content (the static site's white-space: pre-line). */
  preserveLines?: boolean;
  className?: string;
  "data-source"?: number;
  children: ReactNode;
};

export default function Text({ variant, tone = "body", as: Tag = "p", preserveLines, className, children, ...rest }: Props) {
  return (
    <Tag className={cx(styles.text, TEXT_VARIANTS[variant], TEXT_TONES[tone], preserveLines && styles.preserveLines, className)} {...rest}>
      {children}
    </Tag>
  );
}
