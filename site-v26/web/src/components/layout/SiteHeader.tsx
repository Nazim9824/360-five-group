import Link from "next/link";
import MainNav from "@/components/layout/MainNav";
import { HEADER } from "@/content/navigation";
import { pagePath } from "@/lib/routes";
import { cx } from "@/lib/cx";
import styles from "./SiteHeader.module.css";

/**
 * The approved shared header (static site: <header class="site-header">): sticky bar with the
 * logo, the main navigation, the Services mega menu, the "Contact Us" button and, on phones
 * (760px and narrower), the menu button. Styles: SiteHeader.module.css.
 * `data-site-logo` lets the footer's back-to-top button move focus to the logo.
 */
export default function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={cx("wrap", styles.bar)}>
        <Link className={styles.logo} href={pagePath("home")} aria-label={HEADER.logoLabel} data-site-logo>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, like the static site */}
          <img src="/assets/360five-mark.webp" alt="" />
        </Link>
        <MainNav />
      </div>
    </header>
  );
}
