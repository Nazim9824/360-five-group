import { defineConfig, devices } from "@playwright/test";
import { REVIEW_WIDTHS } from "./src/lib/breakpoints";

/**
 * Tests run against the static export (out/), served like a conventional static host
 * by scripts/serve-out.mjs. Run `npm run build` first (`npm run verify` does everything).
 */
const PORT = Number(process.env.TEST_PORT ?? 4310);
export const BASE_URL = `http://127.0.0.1:${PORT}`;
/** The approved static site (tests/reference/static-site), served unchanged for the component comparisons. */
const STATIC_PORT = PORT + 1;
export const STATIC_URL = `http://127.0.0.1:${STATIC_PORT}`;

/** Screen height used with each review width (src/lib/breakpoints.ts, REVIEW_WIDTHS). */
const HEIGHTS: Record<(typeof REVIEW_WIDTHS)[number], number> = { 1440: 900, 1024: 768, 768: 1024, 390: 844, 360: 740 };
const WIDTHS = REVIEW_WIDTHS.map((width) => ({ name: String(width), width, height: HEIGHTS[width] }));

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
      command: `node scripts/serve-out.mjs --port ${STATIC_PORT} --root tests/reference/static-site`,
      url: `${STATIC_URL}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
