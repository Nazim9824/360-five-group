import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./ButtonGroup.module.css";

/** Lays out related buttons (for example the hero's two calls to action). */
export default function ButtonGroup({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx(styles.group, className)}>{children}</div>;
}
