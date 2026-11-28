import { expect, test } from "@playwright/test";
import { evidence, waitForHydration } from "./helpers";

const TARGET = "/feature-tests/caching/target";

test("Link prefetch cacheFor reuses loader data within the TTL and refetches after", async ({ page }, testInfo) => {
  const hits: string[] = [];
  let phase = "load";
  page.on("request", (req) => {
    if (new URL(req.url()).pathname === TARGET) hits.push(phase);
  });

  const visit = async (label: string) => {
    phase = label;
    await page.locator("#cached-link").hover();
    await page.waitForTimeout(250);
    await page.locator("#cached-link").click();
    await expect(page.locator("#hit")).toBeVisible();
    const value = { hit: await page.locator("#hit").textContent(), at: await page.locator("#rendered-at").textContent() };
    phase = `${label}-back`;
    await page.locator("#back-link").click();
    await expect(page.locator("#cached-link")).toBeVisible();
    return value;
  };

  await page.goto("/feature-tests/caching");
  await waitForHydration(page);
  const first = await visit("first");
  const second = await visit("second"); // within cacheFor 3s
  await page.waitForTimeout(3500);
  const third = await visit("third"); // after the TTL

  expect(second, "same loader result within the TTL").toEqual(first);
  expect(hits.filter((p) => p.startsWith("second")), "no request within the TTL").toEqual([]);
  expect(third.hit).not.toBe(first.hit);
  expect(third.at).not.toBe(first.at);

  evidence(
    testInfo,
    `hover prefetch + click: hit=${first.hit}; revisit within 3s: hit=${second.hit} same renderedAt, 0 requests; after 3.5s: hit=${third.hit} new renderedAt; target requests by phase: ${hits.join(",")}`,
  );
});
