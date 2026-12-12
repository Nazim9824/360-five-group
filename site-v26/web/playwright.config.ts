import { defineConfig, devices } from "@playwright/test";

/**
 * Tests run against the static export (out/), served like a conventional static host
 * by scripts/serve-out.mjs. Run `npm run build` first (`npm run verify` does everything).
 */
const PORT = Number(process.env.TEST_PORT ?? 4310);
export const BASE_URL = `http://127.0.0.1:${PORT}`;
/** The approved static site (site-v26/public), served unchanged for the component comparisons. */
const STATIC_PORT = PORT + 1;
export const STATIC_URL = `http://127.0.0.1:${STATIC_PORT}`;

/** The five review widths used for every approved design step. */
const WIDTHS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1024", width: 1024, height: 768 },
  { name: "768", width: 768, height: 1024 },
  { name: "390", width: 390, height: 844 },
  { name: "360", width: 360, height: 740 },
];

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: BASE_URL, trace: "off" },
  projects: [
    { name: "unit", testMatch: "unit/**/*.spec.ts" },
    ...WIDTHS.map((w) => ({
      name: `chromium-${w.name}`,
      testMatch: "e2e/**/*.spec.ts",
      use: { ...devices["Desktop Chrome"], viewport: { width: w.width, height: w.height } },
    })),
  ],
  webServer: [
    {
      command: `node scripts/serve-out.mjs --port ${PORT}`,
      url: `${BASE_URL}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: `node scripts/serve-out.mjs --port ${STATIC_PORT} --root ../public`,
      url: `${STATIC_URL}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
