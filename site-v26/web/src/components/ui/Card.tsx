import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Card.module.css";

export type CardVariant = "panel" | "feature" | "tile";
export type CardTone = "plain" | "sky" | "sage" | "red" | "mist" | "white";

type Props = {
  variant: CardVariant;
  /** `sky` light blue, `sage` light green, `red` brand red, `mist` soft off-white, `white` pure white; `plain` is the tile's off-white. */
  tone?: CardTone;
  as?: "article" | "aside" | "div";
  className?: string;
  children: ReactNode;
};

export default function Card({ variant, tone = "plain", as: Tag = "article", className, children }: Props) {
  return (
    <Tag className={cx(styles.card, styles[variant], tone !== "plain" && styles[tone], className)}>{children}</Tag>
  );
}
