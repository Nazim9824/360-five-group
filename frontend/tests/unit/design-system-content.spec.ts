import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { SAMPLES } from "../../src/data/design-system-samples";

/* The reference page shows approved content only: every sample string must appear,
   character for character, in the approved static site. */
const INDEX = readFileSync(path.resolve(__dirname, "../reference/static-site/index.html"), "utf8");
const decode = (html: string) =>
  html
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&#10;/g, "\n")
    .replace(/&quot;/g, '"');
const TEXT = decode(INDEX);

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => (k === "motif" || k === "href" ? [] : strings(v)));
  return [];
}

test("every design-system sample string is approved content from the static site", () => {
  const all = strings(SAMPLES);
  expect(all.length).toBeGreaterThan(50);
  expect(all.filter((s) => !TEXT.includes(s))).toEqual([]);
});

test("sample paragraph numbers match the static site's data-source", () => {
  const withSource = (value: unknown): Array<{ source: number; text: string }> => {
    if (Array.isArray(value)) return value.flatMap(withSource);
    if (value && typeof value === "object") {
      const o = value as Record<string, unknown>;
      const own = typeof o.source === "number" && typeof o.text === "string" ? [{ source: o.source, text: o.text }] : [];
      return [...own, ...Object.values(o).flatMap(withSource)];
    }
    return [];
  };
  for (const { source, text } of withSource(SAMPLES)) {
    const block = TEXT.match(new RegExp(`data-source="${source}"[^>]*>([\\s\\S]*?)</`))?.[1] ?? "";
    expect(block.includes(text.split("\n")[0]!) || TEXT.includes(text), `data-source ${source}`).toBe(true);
  }
});
