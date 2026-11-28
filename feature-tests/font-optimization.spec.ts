import { expect, test } from "@playwright/test";
import { evidence } from "./helpers";

test("Geist is self-hosted with font-display and a preload hint", async ({ page, request }, testInfo) => {
  const googleRequests: string[] = [];
  const fontRequests: string[] = [];
  page.on("request", (req) => {
    const url = req.url();
    if (/fonts\.(googleapis|gstatic)\.com/.test(url)) googleRequests.push(url);
    else if (req.resourceType() === "font") fontRequests.push(url);
  });

  await page.goto("/feature-tests/font-optimization");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px "Geist Variable"')), "Geist face loaded").toBe(true);
  expect(googleRequests).toEqual([]);
  expect(fontRequests.length).toBeGreaterThan(0);
  for (const url of fontRequests) expect(new URL(url).host).toBe(new URL(page.url()).host);

  const html = await (await request.get("/feature-tests/font-optimization")).text();
  const cssHrefs = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]!);
  const css = (await Promise.all(cssHrefs.map(async (href) => (await request.get(href)).text()))).join("\n");
  const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]!).filter((b) => /Geist Variable/.test(b));
  expect(faces.length, "@font-face for Geist Variable").toBeGreaterThan(0);
  for (const body of faces) {
    expect(body).toMatch(/font-display:\s*swap/);
    expect(body).not.toMatch(/gstatic|googleapis/);
  }

  const preload = html.match(/<link[^>]*rel="preload"[^>]*as="font"[^>]*>/)?.[0];
  expect(preload, '<link rel=preload as=font>').toBeTruthy();
  const href = preload!.match(/href="([^"]+)"/)![1]!;
  const fontResponse = await request.get(href);
  expect(fontResponse.status()).toBe(200);
  expect(fontRequests.map((u) => new URL(u).pathname), "preloaded file is the one the page uses").toContain(href);

  evidence(
    testInfo,
    `${faces.length} Geist @font-face (font-display: swap, same-origin URLs) from Fontsource; preload ${href} (${fontResponse.headers()["content-type"]}); 0 Google Fonts requests, ${fontRequests.length} same-origin font request(s)`,
  );
});
