import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./InfoPanel.module.css";

type Props = { id?: string; hidden?: boolean; className?: string; children?: ReactNode };

/** Keeps the line breaks written in its text. Wrap it in an aria-live region when it updates. */
export default function InfoPanel({ id, hidden, className, children }: Props) {
  return (
    <div id={id} className={cx(styles.panel, className)} hidden={hidden}>
      {children}
    </div>
  );
}
