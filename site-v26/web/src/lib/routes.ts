import { SERVICES, type ServiceKey } from "@/content/services";

/** The four pages. `label` is the approved navigation label; `title` the tab title suffix. */
export const PAGES = [
  { key: "home", path: "/", label: "Home", title: "Home" },
  { key: "services", path: "/services/", label: "Services", title: "Services" },
  { key: "team", path: "/team/", label: "Our Team", title: "Our Team" },
  { key: "contact", path: "/contact/", label: "Contact Us", title: "Contact Us" },
] as const;

export type PageKey = (typeof PAGES)[number]["key"];

export function pagePath(key: PageKey): string {
  const page = PAGES.find((p) => p.key === key);
  if (!page) throw new Error(`Unknown page: ${key}`);
  return page.path;
}

/** Section anchors on Home that existing links point to. */
export const HOME_ANCHORS = ["about", "regional-stage"] as const;

export function serviceHref(key: ServiceKey): string {
  return `/services/#${key}`;
}

export const SERVICE_KEYS: readonly ServiceKey[] = SERVICES.map((s) => s.key);
