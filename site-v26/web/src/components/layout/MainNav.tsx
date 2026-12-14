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
import { ContactIcon, HomeIcon, LinkArrow, ServicesIcon, TeamIcon } from "@/components/ui/icons";
import styles from "./SiteHeader.module.css";

const page = (current: boolean) => (current ? ("page" as const) : undefined);

/**
 * The phone-menu button and the main navigation with the Services mega menu.
 * Behaviour copied from the static site's app.js:
 *   - the phone-menu button opens and closes the menu ("Open menu" / "Close menu", aria-expanded);
 *   - choosing a link closes the phone menu; any change of page or section closes both menus;
 *   - Escape closes both menus and returns focus to the button that opened the one in use;
 *   - the current page's link carries aria-current="page" (see lib/current-nav.ts).
 * The Services menu is a native <details> element, as on the static site.
 *
 * UI Update 09: on phones (760px and narrower) the menu is a compact floating panel below the
 * menu button, with the owner's icon beside each label (the icons are hidden on wider screens).
 * A tap or click outside the open panel closes it.
 */
export default function MainNav() {
  const pathname = usePathname();
  const hash = useLocationHash();
  const location = `${pathname}${hash}`;
  const current = currentNav(pathname, hash);

  // The phone menu remembers the address it was opened on, so it is closed on any other.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === location;
  // UI Update 09: the panel's fade and slide run only from opening the phone menu until it has
  // finished closing, so a change of screen width (e.g. turning a tablet) never shows the closed
  // panel fading out over the page.
  const [animated, setAnimated] = useState(false);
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

  // UI Update 09: a tap or click outside the open phone menu (and its button) closes it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (navRef.current?.contains(target) || toggleRef.current?.contains(target))) return;
      setOpenAt(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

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
        onClick={() => {
          setAnimated(true);
          setOpenAt(open ? null : location);
        }}
      >
        <svg className={cx(styles.mobileIcon, styles.mobileIconOpen)} aria-hidden="true" viewBox="0 0 24 24">
          {/* UI Update 07: the owner's menu icon (was three dots); filled with the text colour. */}
          <path d="M21 5.25H14C13.59 5.25 13.25 4.91 13.25 4.5C13.25 4.09 13.59 3.75 14 3.75H21C21.41 3.75 21.75 4.09 21.75 4.5C21.75 4.91 21.41 5.25 21 5.25Z" />
          <path d="M21 10.25H14C13.59 10.25 13.25 9.91 13.25 9.5C13.25 9.09 13.59 8.75 14 8.75H21C21.41 8.75 21.75 9.09 21.75 9.5C21.75 9.91 21.41 10.25 21 10.25Z" />
          <path d="M21 15.25H3C2.59 15.25 2.25 14.91 2.25 14.5C2.25 14.09 2.59 13.75 3 13.75H21C21.41 13.75 21.75 14.09 21.75 14.5C21.75 14.91 21.41 15.25 21 15.25Z" />
          <path d="M21 20.25H3C2.59 20.25 2.25 19.91 2.25 19.5C2.25 19.09 2.59 18.75 3 18.75H21C21.41 18.75 21.75 19.09 21.75 19.5C21.75 19.91 21.41 20.25 21 20.25Z" />
          <path d="M7.92 10.75H5.08C3.54 10.75 2.75 9.97 2.75 8.42V5.58C2.75 4.04 3.53 3.25 5.08 3.25H7.93C9.47 3.25 10.26 4.03 10.26 5.58V8.43C10.25 9.97 9.47 10.75 7.92 10.75ZM5.08 4.75C4.37 4.75 4.25 4.87 4.25 5.58V8.43C4.25 9.14 4.37 9.26 5.08 9.26H7.93C8.64 9.26 8.76 9.14 8.76 8.43V5.58C8.76 4.87 8.64 4.75 7.93 4.75H5.08Z" />
        </svg>
        <svg className={cx(styles.mobileIcon, styles.mobileIconClose)} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <nav ref={navRef} aria-label={HEADER.navLabel} id="nav" className={cx(styles.links, animated && styles.animated, open && styles.open)}
        onTransitionEnd={(event) => {
          if (!open && event.target === event.currentTarget) setAnimated(false);
        }} onClick={onNavClick}>
        <Link href={pagePath("home")} aria-current={page(current.page === "home")}>
          <HomeIcon className={styles.navIcon} />
          {HEADER.links.home}
        </Link>
        <details ref={menuRef} className={styles.menu}>
          <summary aria-current={page(current.page === "services")}>
            <ServicesIcon className={styles.navIcon} />
            {HEADER.links.services}
          </summary>
          <div className={styles.mega}>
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
                    <LinkArrow className="" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </details>
        <Link href={pagePath("team")} aria-current={page(current.page === "team")}>
          <TeamIcon className={styles.navIcon} />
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
          <ContactIcon className={styles.navIcon} />
          {HEADER.links.contact}
        </Button>
      </nav>
    </>
  );
}
