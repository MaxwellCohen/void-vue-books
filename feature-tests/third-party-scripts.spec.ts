import { expect, test } from "@playwright/test";
import { evidence } from "./helpers";

test("stand-in third-party script is deferred and eventually runs", async ({ page, request }, testInfo) => {
  const html = await (await request.get("/feature-tests/third-party-scripts")).text();
  const tags = [...html.matchAll(/<script[^>]*fake-third-party\.js[^>]*>/g)].map((m) => m[0]);
  expect(tags.length).toBe(1);
  expect(tags[0], "not parser-blocking").toMatch(/\s(defer|async)(=|\s|>)/);

  await page.goto("/feature-tests/third-party-scripts");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __ftThirdParty?: { ran: boolean } }).__ftThirdParty?.ran)).toBe(true);
  const info = await page.evaluate(() => {
    const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const tp = (window as unknown as { __ftThirdParty: { readyState: string; at: number } }).__ftThirdParty;
    return { ...tp, domInteractive: nav!.domInteractive };
  });
  expect(info.readyState, "ran after the parser finished").toBe("interactive");
  expect(info.at).toBeGreaterThanOrEqual(info.domInteractive);

  evidence(
    testInfo,
    `SSR head has ${tags[0]}; ran with document.readyState=${info.readyState} at ${info.at.toFixed(0)}ms (domInteractive ${info.domInteractive.toFixed(0)}ms), so parsing was not blocked`,
  );
});
