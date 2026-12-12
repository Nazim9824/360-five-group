import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Container.module.css";

type Props = { as?: "div" | "section" | "article" | "header" | "footer"; className?: string; children: ReactNode };

/** Centres content at the approved maximum width with the responsive page gutter. */
export default function Container({ as: Tag = "div", className, children }: Props) {
  return <Tag className={cx(styles.container, className)}>{children}</Tag>;
}
