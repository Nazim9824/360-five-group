import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { LinkArrow } from "./icons";
import styles from "./Button.module.css";

export const BUTTON_VARIANTS = {
  light: styles.light,
  "outline-light": styles.outlineLight,
  accent: styles.accent,
  brand: styles.brand,
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

type Common = {
  /** `light` and `outline-light` sit on the red photo backgrounds; `accent` and `brand` (red) on light pages. */
  variant: ButtonVariant;
  /** `compact` is the smaller header button (accent only). */
  size?: "default" | "compact";
  /** Show the diagonal arrow after the label (all approved buttons have it). */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};
type LinkProps = Common & {
  href: string;
  target?: "_blank";
  rel?: string;
  /** Marks the link to the page being shown (the header's "Contact Us" on the Contact page). */
  "aria-current"?: "page";
};
type ActionProps = Common & { href?: undefined; type?: "button" | "submit"; onClick?: () => void };

/**
 * Pill button. With `href` it is a link (a page address uses client-side navigation;
 * `mailto:` and external addresses use a plain link). Without `href` it is a <button>.
 */
export default function Button(props: LinkProps | ActionProps) {
  const { variant, size = "default", arrow = true, className, children } = props;
  const classes = cx(styles.button, BUTTON_VARIANTS[variant], size === "compact" && styles.compact, className);
  const content = (
    <>
      {children}
      {arrow && <> <LinkArrow /></>}
    </>
  );

  if (props.href === undefined) {
    return (
      <button className={classes} type={props.type ?? "button"} onClick={props.onClick}>
        {content}
      </button>
    );
  }
  const internal = props.href.startsWith("/") && !props.href.startsWith("//");
  if (internal) {
    return (
      <Link className={classes} href={props.href} aria-current={props["aria-current"]}>
        {content}
      </Link>
    );
  }
  return (
    <a className={classes} href={props.href} target={props.target} rel={props.rel}>
      {content}
    </a>
  );
}
