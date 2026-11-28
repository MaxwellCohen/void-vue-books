import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { evidence, ROOT } from "./helpers";

const STATIC_MARKER = "FT_ISLAND_STATIC_MARKER_7c2e";

test("island page ships only the island's JS and the island is interactive", async ({ page, request }, testInfo) => {
  const scripts: { body: string; url: string }[] = [];
  page.on("response", async (response) => {
    if (response.request().resourceType() !== "script") return;
    scripts.push({ body: await response.text().catch(() => ""), url: new URL(response.url()).pathname });
  });

  const html = await (await request.get("/feature-tests/islands")).text();
  expect(html).toContain(STATIC_MARKER);
  expect(html).toContain('data-hydrate="load"');

  await page.goto("/feature-tests/islands");
  await expect(page.locator("#static-panel")).toContainText(STATIC_MARKER);
  await expect(page.locator("[data-island][data-hydrated]")).toHaveCount(1);
  await page.locator("#island-button").click();
  await expect(page.locator("#island-count")).toHaveText("1");
  await page.waitForLoadState("networkidle");

  const leaking = scripts.filter((s) => s.body.includes(STATIC_MARKER)).map((s) => s.url);
  expect(leaking, "static component code must not reach the island page").toEqual([]);
  const fullApp = scripts.filter((s) => /pages-client/.test(s.url)).map((s) => s.url);
  expect(fullApp, "full pages router not loaded").toEqual([]);

  // Void still emits the island page into the regular Pages client route table (lazy chunk).
  const dir = join(ROOT, "dist/client/assets");
  const chunks = readdirSync(dir).filter((n) => n.endsWith(".js") && readFileSync(join(dir, n), "utf8").includes(STATIC_MARKER));

  evidence(
    testInfo,
    `marker in SSR HTML, in 0 of ${scripts.length} JS responses on the page (${scripts.map((s) => s.url.replace("/assets/", "")).join(", ")}); island hydrated and counted to 1; note: built chunk(s) ${chunks.join(", ") || "none"} still contain it (lazy route for client navigation from regular pages, never requested here)`,
  );
});
