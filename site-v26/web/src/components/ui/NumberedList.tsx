import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./NumberedList.module.css";

type Item = { key: string; content: ReactNode; source?: number };
type Props = {
  variant: "rows" | "cards";
  /** `ol` when the order matters; the numbers are drawn by CSS either way. */
  as?: "ul" | "ol";
  items: readonly Item[];
  className?: string;
};

export default function NumberedList({ variant, as: Tag = "ul", items, className }: Props) {
  return (
    <Tag className={cx(styles.list, styles[variant], className)}>
      {items.map((item) => (
        <li key={item.key} className={styles.item} data-source={item.source}>
          {item.content}
        </li>
      ))}
    </Tag>
  );
}
