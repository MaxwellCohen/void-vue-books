import { expect, test } from "@playwright/test";
import { evidence, waitForHydration } from "./helpers";

const HOVER = "/feature-tests/route-prefetching/hover-target";
const VISIBLE = "/feature-tests/route-prefetching/visible-target";

test("Link prefetches the target route on hover and when visible, before click", async ({ page }, testInfo) => {
  const seen: { phase: string; path: string; type: string; url: string }[] = [];
  let phase = "load";
  page.on("request", (req) => {
    const url = new URL(req.url());
    const target = [HOVER, VISIBLE].find((p) => url.pathname === p) ?? (/(hover|visible)-target-[^/]*\.js$/.test(url.pathname) ? url.pathname : undefined);
    if (target) seen.push({ phase, path: url.pathname, type: req.resourceType(), url: url.pathname + url.search });
  });

  await page.goto("/feature-tests/route-prefetching");
  await waitForHydration(page);
  await page.waitForLoadState("networkidle");
  expect(seen.filter((s) => s.path === HOVER || s.path === VISIBLE), "no target data before interaction").toEqual([]);

  phase = "hover";
  await page.locator("#hover-link").hover();
  await expect.poll(() => seen.filter((s) => s.phase === "hover" && s.path === HOVER).length).toBeGreaterThan(0);
  expect(seen.some((s) => s.path === VISIBLE), "offscreen link not prefetched").toBe(false);

  phase = "scroll";
  await page.locator("#visible-link").scrollIntoViewIfNeeded();
  await expect.poll(() => seen.filter((s) => s.phase === "scroll" && s.path === VISIBLE).length).toBeGreaterThan(0);

  phase = "click";
  await page.locator("#visible-link").click();
  await expect(page.locator("#target")).toHaveText("FT_PREFETCH_VISIBLE_TARGET");
  expect(seen.filter((s) => s.phase === "click" && s.path === VISIBLE), "click reused prefetched data").toEqual([]);

  const describe = (p: string) => seen.filter((s) => s.phase === p).map((s) => `${s.type} ${s.url}`).join(" + ");
  evidence(testInfo, `hover → ${describe("hover")}; scroll into view → ${describe("scroll")}; click → ${seen.filter((s) => s.phase === "click").length} requests (prefetched data reused)`);
});
