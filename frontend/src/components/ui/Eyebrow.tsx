import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Eyebrow.module.css";

type Props = { tone?: "accent" | "on-image" | "grey"; className?: string; children: ReactNode };

/** Uppercase label above a title: blue-grey accent (default), soft white on photos, or grey. */
export default function Eyebrow({ tone = "accent", className, children }: Props) {
  return (
    <p className={cx(styles.eyebrow, tone === "on-image" && styles.onImage, tone === "grey" && styles.grey, className)}>
      {children}
    </p>
  );
}
