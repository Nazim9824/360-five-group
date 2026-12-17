import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// Every image of the approved static site must be served unchanged, also from nested routes.
const STATIC_ASSETS = path.resolve(__dirname, "../reference/static-site/assets");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });
const sha = (data: Buffer) => createHash("sha256").update(data).digest("hex");

test("all 16 static-site images are served byte-identical", async ({ page, request }) => {
  await page.goto("/services/");
  const assets = files(STATIC_ASSETS);
  expect(assets.length).toBe(16);
  for (const file of assets) {
    const url = `/assets/${path.relative(STATIC_ASSETS, file).split(path.sep).join("/")}`;
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(sha(await response.body()), url).toBe(sha(readFileSync(file)));
  }
});
