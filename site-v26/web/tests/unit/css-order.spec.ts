import { expect, test } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

/*
 * Guard for deterministic styling (engineering audit, CSS finding C1).
 *
 * A section often passes its own class to a shared component, e.g.
 *   <Text variant="intro" className={styles.text}>
 * When both stylesheets set the same property with a selector of the same weight (one class,
 * ".text" against ".intro"), the browser uses whichever stylesheet comes later in the bundle.
 * That order is decided by the build and can change when an unrelated component is added:
 * this is what changed the Our Team paragraph line height (fixed with "p.text").
 *
 * This test lists every such pair and fails if a one-class rule of the section sets a property
 * that a one-class rule of the shared component also sets. To override a shared style, give the
 * section's rule more weight (e.g. "p.text" or ".parent .text"), as the existing overrides do.
 */
const SRC = path.resolve(__dirname, "../../src");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });

type Rule = { cls: string; media: string; props: Set<string> };

/** One-class rules (".name { … }", also inside @media) with the properties they set. */
function singleClassRules(file: string): Rule[] {
  const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: Rule[] = [];
  const walk = (text: string, media: string) => {
    let i = 0;
    for (;;) {
      const open = text.indexOf("{", i);
      if (open < 0) return;
      const selector = text.slice(i, open).replace(/[{}]/g, "").trim();
      let depth = 1;
      let j = open + 1;
      while (depth && j < text.length) {
        if (text[j] === "{") depth++;
        else if (text[j] === "}") depth--;
        j++;
      }
      const body = text.slice(open + 1, j - 1);
      if (selector.startsWith("@media")) walk(body, selector);
      else if (!selector.startsWith("@")) {
        const props = new Set(
          body
            .split(";")
            .filter((d) => d.includes(":"))
            .map((d) => d.split(":")[0]!.trim()),
        );
        for (const part of selector.split(",")) {
          const m = /^\.([A-Za-z][\w-]*)$/.exec(part.trim());
          if (m) rules.push({ cls: m[1]!, media, props });
        }
      }
      i = j;
    }
  };
  walk(css, "");
  return rules;
}

const TSX = files(SRC).filter((f) => f.endsWith(".tsx"));
const moduleOf = (tsx: string): string | null => {
  const m = /import styles from "(\.[^"]+\.module\.css)"/.exec(readFileSync(tsx, "utf8"));
  return m ? path.resolve(path.dirname(tsx), m[1]!) : null;
};
/** Shared components that accept a className: name → their stylesheet. */
const SHARED = new Map<string, string>();
for (const dir of ["components/ui", "components/layout"]) {
  for (const f of files(path.join(SRC, dir)).filter((x) => x.endsWith(".tsx"))) {
    const css = moduleOf(f);
    if (css && /className\??:\s*string/.test(readFileSync(f, "utf8"))) SHARED.set(path.basename(f, ".tsx"), css);
  }
}

test("shared components and section overrides do not depend on stylesheet order", () => {
  const uses: string[] = [];
  const conflicts: string[] = [];
  for (const tsx of TSX) {
    const own = moduleOf(tsx);
    if (!own) continue;
    const source = readFileSync(tsx, "utf8");
    const ownRules = singleClassRules(own);
    for (const m of source.matchAll(/<([A-Z]\w*)\b([^>]*?)className=\{([^}]*)\}/g)) {
      const shared = SHARED.get(m[1]!);
      if (!shared || shared === own) continue;
      const sharedProps = new Set(singleClassRules(shared).flatMap((r) => [...r.props]));
      for (const [, cls] of m[3]!.matchAll(/styles\.(\w+)/g)) {
        uses.push(`${m[1]} .${cls}`);
        for (const rule of ownRules.filter((r) => r.cls === cls)) {
          const clash = [...rule.props].filter((p) => sharedProps.has(p));
          if (clash.length) conflicts.push(`${path.relative(SRC, tsx)}: <${m[1]}> .${cls} ${rule.media} sets ${clash.join(", ")}`);
        }
      }
    }
  }
  expect(uses.length, "the scan found the section overrides").toBeGreaterThan(20);
  expect(conflicts).toEqual([]);
});
