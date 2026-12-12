"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import Button from "@/components/ui/Button";
import { HEADER, MEGA_MENU } from "@/content/navigation";
import { currentNav } from "@/lib/current-nav";
import { CLOSE_MENUS_EVENT, useLocationHash } from "@/lib/location-hash";
import { pagePath, serviceHref } from "@/lib/routes";
import { cx } from "@/lib/cx";
import styles from "./SiteHeader.module.css";

const page = (current: boolean) => (current ? ("page" as const) : undefined);

function Arrow() {
  return (
    <svg viewBox="0 0 16 16">
      <path d="M4 12 12 4M5 4h7v7" />
    </svg>
  );
}

/**
 * The phone-menu button and the main navigation with the Services mega menu.
 * Behaviour copied from the static site's app.js:
 *   - the phone-menu button opens and closes the menu ("Open menu" / "Close menu", aria-expanded);
 *   - choosing a link closes the phone menu; any change of page or section closes both menus;
 *   - Escape closes both menus and returns focus to the button that opened the one in use;
 *   - the current page's link carries aria-current="page" (see lib/current-nav.ts).
 * The Services menu is a native <details> element, as on the static site.
 */
export default function MainNav() {
  const pathname = usePathname();
  const hash = useLocationHash();
  const location = `${pathname}${hash}`;
  const current = currentNav(pathname, hash);

  // The phone menu remembers the address it was opened on, so it is closed on any other.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === location;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);

  // A change of page or section closes the Services menu (static: render() sets serviceMenu.open = false).
  useEffect(() => {
    if (menuRef.current) menuRef.current.open = false;
  }, [location]);

  useEffect(() => {
    const closeAll = () => {
      if (menuRef.current) menuRef.current.open = false;
      setOpenAt(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const focused = document.activeElement;
      const nav = navRef.current;
      const menu = menuRef.current;
      const navOpen = nav?.classList.contains(styles.open ?? "") ?? false;
      const focusTarget =
        navOpen && nav?.contains(focused)
          ? toggleRef.current
          : menu?.open && menu.contains(focused)
            ? menu.querySelector("summary")
            : null;
      closeAll();
      focusTarget?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener(CLOSE_MENUS_EVENT, closeAll);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(CLOSE_MENUS_EVENT, closeAll);
    };
  }, []);

  const onNavClick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest("a")) setOpenAt(null);
  };

  return (
    <>
      <button
        ref={toggleRef}
        aria-controls="nav"
        aria-expanded={open}
        aria-label={open ? HEADER.closeMenu : HEADER.openMenu}
        className={styles.mobile}
        type="button"
        onClick={() => setOpenAt(open ? null : location)}
      >
        <svg className={cx(styles.mobileIcon, styles.mobileIconOpen)} aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="5" cy="12" r="1.9" />
          <circle cx="12" cy="12" r="1.9" />
          <circle cx="19" cy="12" r="1.9" />
        </svg>
        <svg className={cx(styles.mobileIcon, styles.mobileIconClose)} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <nav ref={navRef} aria-label={HEADER.navLabel} id="nav" className={cx(styles.links, open && styles.open)} onClick={onNavClick}>
        <Link href={pagePath("home")} aria-current={page(current.page === "home")}>
          {HEADER.links.home}
        </Link>
        <details ref={menuRef} className={styles.menu}>
          <summary aria-current={page(current.page === "services")}>{HEADER.links.services}</summary>
          <div className={styles.mega}>
            <div className={styles.megaIntro}>
              <span className={styles.megaKicker}>{MEGA_MENU.kicker}</span>
              <h2>{MEGA_MENU.title}</h2>
              <p>{MEGA_MENU.intro}</p>
              <Link
                className={styles.megaAll}
                href={pagePath("services")}
                aria-current={page(current.page === "services" && current.service === null)}
              >
                {MEGA_MENU.allServices}{" "}
                <span className={styles.megaArrow} aria-hidden="true">
                  <Arrow />
                </span>
              </Link>
            </div>
            <div className={styles.megaCards}>
              {MEGA_MENU.services.map((service) => (
                <Link
                  key={service.key}
                  className={styles.megaCard}
                  data-service={service.key}
                  href={serviceHref(service.key)}
                  aria-current={page(current.service === service.key)}
                >
                  <span className={styles.megaCardName}>{service.name}</span>
                  <span className={styles.megaCardArrow} aria-hidden="true">
                    <Arrow />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </details>
        <Link href={pagePath("team")} aria-current={page(current.page === "team")}>
          {HEADER.links.team}
        </Link>
        <Button
          variant="accent"
          size="compact"
          arrow={false}
          className={styles.btn}
          href={pagePath("contact")}
          aria-current={page(current.page === "contact")}
        >
          {HEADER.links.contact}
        </Button>
      </nav>
    </>
  );
}
