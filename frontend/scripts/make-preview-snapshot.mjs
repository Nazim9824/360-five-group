// Makes a self-contained copy of one exported page (default: the design-system reference
// page) for a private Claude artifact preview, without external hosting.
//
// Why a separate copy: the artifact viewer refuses file names that start with "_", so the
// Next.js export (out/_next/…, out/__next.*.txt) cannot be uploaded as it is. This script
//   - copies out/<page>/index.html to preview-snapshot/index.html,
//   - copies out/_next/static/chunks (and media) to preview-snapshot/next/static, and out/fonts and out/assets,
//   - rewrites the addresses in the HTML, CSS and JavaScript to these relative paths.
// Nothing in out/ or src/ changes. preview-snapshot/ is ignored by Git.
// Limits: links to other pages do not work inside the snapshot (only one page is copied).
//
// Usage: npm run build && node scripts/make-preview-snapshot.mjs [--page design-system]
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(web, "out");
const dest = path.join(web, "preview-snapshot");
const i = process.argv.indexOf("--page");
const page = i > -1 ? process.argv[i + 1] : "design-system";
const source = path.join(out, page ?? "", "index.html");
if (!existsSync(source)) {
  console.error(`${path.relative(web, source)} not found. Run \`npm run build\` first.`);
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
// The build-ID folder holds only manifests (names starting with "_") that the exported page does not load.
for (const dir of readdirSync(path.join(out, "_next", "static")).filter((d) => ["chunks", "media"].includes(d))) {
  cpSync(path.join(out, "_next", "static", dir), path.join(dest, "next", "static", dir), { recursive: true });
}
cpSync(path.join(out, "fonts"), path.join(dest, "fonts"), { recursive: true });
cpSync(path.join(out, "assets"), path.join(dest, "assets"), { recursive: true });

const files = (dir) => readdirSync(dir).flatMap((n) => (statSync(path.join(dir, n)).isDirectory() ? files(path.join(dir, n)) : [path.join(dir, n)]));
const rewrite = (text, prefix) =>
  text
    .replaceAll("/_next/", `${prefix}next/`)
    .replace(/(["'(\s])\/(fonts|assets)\//g, `$1${prefix}$2/`);

// HTML: paths relative to index.html
writeFileSync(path.join(dest, "index.html"), rewrite(readFileSync(source, "utf8"), ""));
for (const file of files(path.join(dest, "next"))) {
  if (file.endsWith(".css")) {
    // CSS: url() paths are relative to the stylesheet itself
    const up = path.relative(path.dirname(file), dest).split(path.sep).join("/") + "/";
    writeFileSync(file, rewrite(readFileSync(file, "utf8"), up));
  } else if (file.endsWith(".js")) {
    // JavaScript: chunk addresses are resolved against the page (index.html)
    writeFileSync(file, readFileSync(file, "utf8").replaceAll('"/_next/"', '"next/"'));
  }
}
// Readable by any user: the preview tool serves only world-readable files.
const dirs = (dir) => [dir, ...readdirSync(dir).filter((n) => statSync(path.join(dir, n)).isDirectory()).flatMap((n) => dirs(path.join(dir, n)))];
for (const d of dirs(dest)) chmodSync(d, 0o755);
for (const f of files(dest)) chmodSync(f, 0o644);
const bad = files(dest).filter((f) => path.relative(dest, f).split(path.sep).some((part) => part.startsWith("_") || part.startsWith(".")));
if (bad.length) {
  console.error("Names the artifact viewer refuses:", bad);
  process.exit(1);
}
console.log(`Snapshot of /${page}/ written to ${path.relative(web, dest)}/ (${files(dest).length} files).`);
