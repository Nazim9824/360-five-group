// Renders each 3D scene in headless Chromium and saves a transparent PNG to out/<service>.png.
// Usage (from this folder): npm install, then `node render.cjs` (all seven) or `node render.cjs market-entry`.
// A tiny static server is started on a free local port so the browser can load three.js as ES modules.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const ALL = ['market-entry', 'investment-advisory', 'gateway-to-asean', 'gateway-to-india', 'compliance', 'cfo-advisory', 'management-consulting'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  const names = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
  // Set CHROMIUM_PATH to use an existing Chrome/Chromium instead of Playwright's own download.
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
  page.on('pageerror', e => console.error('page error:', e.message));
  for (const name of names) {
    await page.goto(`${base}/render.html?scene=${name}`);
    await page.waitForFunction(() => window.done === true, null, { timeout: 120000 });
    const data = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
    fs.writeFileSync(path.join(ROOT, 'out', `${name}.png`), Buffer.from(data.split(',')[1], 'base64'));
    console.log('rendered', name);
  }
  await browser.close();
  server.close();
})();
