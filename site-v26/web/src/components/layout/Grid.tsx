import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Grid.module.css";

/** Approved layouts. See Grid.module.css for where each one is used on the static site. */
export const GRID_LAYOUTS = {
  "cards-4": styles.cards4,
  "cards-2": styles.cards2,
  "columns-3": styles.columns3,
  "tiles-3": styles.tiles3,
  "split-about": styles.splitAbout,
  "split-45-55": styles.split4555,
  "split-45-55-center": styles.split4555Center,
  "split-5-7": styles.split57,
  "split-4-8": styles.split48,
  stack: styles.stack,
} as const;

export type GridLayout = keyof typeof GRID_LAYOUTS;

type Props = {
  layout: GridLayout;
  as?: "div" | "ul" | "ol";
  role?: "group";
  "aria-label"?: string;
  className?: string;
  children: ReactNode;
};

/** A responsive grid in one of the approved layouts. Lists (`as="ul"`) lose their bullets. */
export default function Grid({ layout, as: Tag = "div", className, children, ...rest }: Props) {
  return (
    <Tag className={cx(styles.grid, GRID_LAYOUTS[layout], Tag !== "div" && styles.list, className)} {...rest}>
      {children}
    </Tag>
  );
}

/** A list item that lets its card fill the grid cell (static: .hx-svc-grid > li). */
export function GridItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>;
}
