// Serves the static export in out/ the way a conventional static host does,
// for local review and for the Playwright tests. No dependencies.
//   - /services  -> 308 redirect to /services/
//   - /services/ -> out/services/index.html
//   - unknown    -> 404 with out/404.html
//   - every response carries X-Robots-Tag: noindex, nofollow (as public/_headers does on Cloudflare Pages)
// Usage: node scripts/serve-out.mjs [--port 4310] [--host 127.0.0.1] [--root <folder>]
//   --root serves another folder instead of out/ (the tests use it for the approved static
//   site in tests/reference/static-site, to compare the design-system components with it).
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(projectDir, arg("root", "out"));
const port = Number(arg("port", process.env.PORT ?? "4310"));
const host = arg("host", "127.0.0.1");

if (!existsSync(path.join(root, "index.html"))) {
  console.error(`${path.relative(projectDir, root)}/index.html not found. Run \`npm run build\` first.`);
  process.exit(1);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function send(res, status, file, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
    "X-Robots-Tag": "noindex, nofollow",
    ...extraHeaders,
  });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://${host}`);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const target = path.resolve(root, `.${pathname}`);
  const notFound = () =>
    existsSync(path.join(root, "404.html")) ? send(res, 404, path.join(root, "404.html")) : res.writeHead(404).end();
  // Never serve files outside out/, or the Cloudflare configuration file.
  if ((target !== root && !target.startsWith(root + path.sep)) || pathname === "/_headers") return notFound();

  const stats = existsSync(target) ? statSync(target) : null;
  if (stats?.isDirectory()) {
    if (!pathname.endsWith("/")) {
      res.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    const index = path.join(target, "index.html");
    return existsSync(index) ? send(res, 200, index) : notFound();
  }
  if (stats?.isFile()) return send(res, 200, target);
  return notFound();
}).listen(port, host, () => {
  console.log(`Serving ${path.relative(projectDir, root)}/ at http://${host}:${port}/`);
});
