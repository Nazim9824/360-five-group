import type { Metadata } from "next";
import { SITE } from "@/content/site";
import { PAGES, type PageKey } from "@/lib/routes";

/** Tab title in the static site's format: "360 Five Group | Services". */
export function pageMetadata(key: PageKey): Metadata {
  const page = PAGES.find((p) => p.key === key);
  if (!page) throw new Error(`Unknown page: ${key}`);
  return { title: `${SITE.name}${SITE.titleSeparator}${page.title}` };
}
