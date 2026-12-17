import { applyApprovedChanges } from "./approved-changes";
import type { Page } from "@playwright/test";

/*
 * Helpers to compare a migrated part with the same element of the approved static website
 * (frontend/tests/reference/static-site, served unchanged on the next port). Same method as shared-chrome.spec.ts:
 * computed styles plus each element's position and size, with only two documented equivalences.
 */
export const STATIC_URL = `http://127.0.0.1:${Number(process.env.TEST_PORT ?? 4310) + 1}`;

export type Route = "home" | "services" | "team" | "contact";
export const NEXT_PATH: Record<Route, string> = { home: "/", services: "/services/", team: "/team/", contact: "/contact/" };

export const PROPS = [
  "display", "position", "top", "z-index", "visibility", "opacity", "transform", "overflow-x", "overflow-y",
  "width", "height", "min-height", "max-height", "max-width",
  "margin-top", "margin-right", "margin-bottom", "margin-left",
  "padding-top", "padding-right", "padding-bottom", "padding-left",
  "color", "background-color", "background-image", "background-size", "background-position", "background-repeat",
  "backdrop-filter", "box-shadow",
  ...["top", "right", "bottom", "left"].flatMap((s) => [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`]),
  "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
  "flex-direction", "flex-wrap", "align-items", "justify-content", "justify-items", "gap", "flex-grow", "flex-shrink", "flex-basis", "order",
  "grid-template-columns", "grid-template-rows",
  "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-transform", "text-align",
  "text-decoration-line", "text-decoration-color", "text-underline-offset", "text-decoration-thickness",
  "white-space", "text-wrap-mode", "text-wrap-style", "font-variation-settings", "overflow-wrap", "hyphens",
  "cursor", "content", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
  "transition-property", "transition-duration", "pointer-events",
];

export type Part = { name: string; sel: string; pseudo?: "::before" | "::after" };
export type Measured = Record<string, Record<string, string>>;

/**
 * Computed styles plus position (from the top of the page, or from the top of `origin` when given)
 * and size, rounded to 0.5px.
 */
export async function measure(page: Page, parts: Part[], props: string[] = PROPS, origin?: string): Promise<Measured> {
  return page.evaluate(
    ([list, names, from]) => {
      const top = from ? document.querySelector(from)!.getBoundingClientRect().top + window.scrollY : 0;
      const out: Record<string, Record<string, string>> = {};
      for (const part of list) {
        const el = document.querySelector(part.sel);
        if (!el) {
          out[part.name] = { element: "missing" };
          continue;
        }
        const cs = getComputedStyle(el, part.pseudo ?? null);
        const row: Record<string, string> = {};
        for (const p of names) row[p] = cs.getPropertyValue(p).replace(/http:\/\/127\.0\.0\.1:\d+/g, "");
        row["font-family (first)"] = cs.getPropertyValue("font-family").split(",")[0]!.trim().replace(/["']/g, "");
        if (!part.pseudo && el.getClientRects().length > 0) {
          const r = el.getBoundingClientRect();
          const px = (n: number) => String(Math.round(n * 2) / 2);
          Object.assign(row, { "box x": px(r.left), "box y": px(r.top + window.scrollY - top), "box width": px(r.width), "box height": px(r.height) });
        }
        out[part.name] = row;
      }
      return out;
    },
    [parts, props, origin] as const,
  );
}

/**
 * The two documented equivalences, nothing else:
 *  - "0% 0%" and "0px 0px": the build's CSS minifier writes `background:transparent` as `background:0 0`;
 *  - pixel lengths within 0.25px: installed font files (static) vs self-hosted web-font copies (migration).
 */
export function same(a: string | undefined, b: string | undefined): boolean {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  const position = (v: string) => (v === "0% 0%" ? "0px 0px" : v);
  if (position(a) === position(b)) return true;
  const numbers = (v: string) => v.match(/-?\d*\.?\d+(?=px)/g)?.map(Number) ?? [];
  const shape = (v: string) => v.replace(/-?\d*\.?\d+px/g, "#");
  const na = numbers(a);
  const nb = numbers(b);
  return na.length > 0 && shape(a) === shape(b) && na.length === nb.length && na.every((n, i) => Math.abs(n - nb[i]!) <= 0.25);
}

export function differences(a: Measured, b: Measured, label: string): string[] {
  const out: string[] = [];
  for (const [name, row] of Object.entries(a)) {
    if (row.element === "missing" || b[name]?.element === "missing") {
      out.push(`${label} · ${name}: element not found (static ${row.element ?? "found"}, migrated ${b[name]?.element ?? "found"})`);
      continue;
    }
    for (const [prop, value] of Object.entries(row)) {
      if (!same(value, b[name]?.[prop])) out.push(`${label} · ${name} · ${prop}: static "${value}" vs migrated "${b[name]?.[prop]}"`);
    }
  }
  return out;
}

export async function openStatic(page: Page, route: Route) {
  // The static site links Google Fonts; tests stay offline. The same fonts are installed locally.
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await applyApprovedChanges(page);
  await page.goto(`${STATIC_URL}/#${route}`);
  await page.locator(`main[data-page="${route}"]`).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

export async function openNext(page: Page, route: Route) {
  await page.goto(NEXT_PATH[route]);
  await page.evaluate(() => document.fonts.ready);
}
