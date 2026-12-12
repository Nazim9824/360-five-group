import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Section.module.css";

export type SectionTone = "surface" | "bg" | "band";

type Props = {
  tone?: SectionTone;
  id?: string;
  "aria-labelledby"?: string;
  className?: string;
  children: ReactNode;
};

const TONE: Record<SectionTone, string> = {
  surface: styles.surface ?? "",
  bg: styles.bg ?? "",
  band: styles.band ?? "",
};

/**
 * A full-width page section with the approved vertical rhythm.
 * `surface` white, `bg` warm off-white (#fbfaf7), `band` the black Core Values band.
 */
export default function Section({ tone = "surface", id, className, children, ...aria }: Props) {
  return (
    <section id={id} className={cx(styles.section, TONE[tone], className)} {...aria}>
      {children}
    </section>
  );
}
