import { SERVICE_KEYS, PAGES, type PageKey } from "@/lib/routes";
import type { ServiceKey } from "@/content/services";

export type CurrentNav = { page: PageKey | null; service: ServiceKey | null };

/**
 * Which navigation link is "current" (aria-current="page"), as in the static site's
 * updateCurrentNavigation(): the exact link if the menu has one, otherwise its page.
 *   /services/#market-entry → that service card (and the Services menu button)
 *   /services/              → the "Services" link inside the menu (and the menu button)
 *   /, /#about              → Home · /team/ → Our Team · /contact/ → Contact Us
 */
export function currentNav(pathname: string, hash: string): CurrentNav {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const page = PAGES.find((p) => p.path === path)?.key ?? null;
  const key = hash.startsWith("#") ? hash.slice(1) : hash;
  const service = page === "services" ? (SERVICE_KEYS.find((k) => k === key) ?? null) : null;
  return { page, service };
}
