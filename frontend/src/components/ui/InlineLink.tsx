import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./InlineLink.module.css";

type Props = { href: string; target?: "_blank"; rel?: string; children: ReactNode };

/** A link inside running text. Page addresses navigate client-side; others are plain links. */
export default function InlineLink({ href, target, rel, children }: Props) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link className={styles.link} href={href}>
        {children}
      </Link>
    );
  }
  return (
    <a className={styles.link} href={href} target={target} rel={rel}>
      {children}
    </a>
  );
}
