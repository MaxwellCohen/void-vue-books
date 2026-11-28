import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { evidence, ROOT } from "./helpers";

const renderedAt = (html: string) => html.match(/<span id="rendered-at">([^<]*)<\/span>/)?.[1];

test("per-request SSR, client-only, and build-time SSG output", async ({ page, request }, testInfo) => {
  const get = async (path: string) => (await request.get(path)).text();

  // Mode 1: per-request SSR (prerender = false): timestamp changes between requests.
  const ssr1 = renderedAt(await get("/feature-tests/render-modes/ssr"));
  await page.waitForTimeout(20);
  const ssr2 = renderedAt(await get("/feature-tests/render-modes/ssr"));
  expect(ssr1).toBeTruthy();
  expect(ssr2).not.toBe(ssr1);

  // Mode 2: client-only (ssr = false): no SSR markup, rendered in the browser.
  const clientHtml = await get("/feature-tests/render-modes/client");
  expect(renderedAt(clientHtml), "client-only route has no SSR markup").toBeUndefined();
  await page.goto("/feature-tests/render-modes/client");
  await expect(page.locator("#rendered-at")).toHaveText(/\d{4}-\d\d-\d\dT/);

  // Mode 3: SSG (output: "static"): HTML written at build time; SSR page is not prerendered.
  const file = join(ROOT, "dist/client/feature-tests/render-modes/static.html");
  expect(existsSync(file), "prerendered HTML in build output").toBe(true);
  expect(existsSync(join(ROOT, "dist/client/feature-tests/render-modes/ssr.html")), "ssr page not prerendered").toBe(false);
  const built = renderedAt(readFileSync(file, "utf8"));
  expect(built).toBeTruthy();
  // What the Node server does with that file (recorded, not asserted).
  const served1 = renderedAt(await get("/feature-tests/render-modes/static"));
  await page.waitForTimeout(20);
  const served2 = renderedAt(await get("/feature-tests/render-modes/static"));
  const servedFromFile = served1 === built && served2 === built;

  evidence(
    testInfo,
    `ssr (prerender=false): "${ssr1}" then "${ssr2}"; client (ssr=false): no SSR markup, rendered in browser; SSG: dist/client/feature-tests/render-modes/static.html built at "${built}", but the node server ${servedFromFile ? "serves that file" : `re-renders it per request ("${served1}", "${served2}"), so SSG output is only for static hosting of dist/client`}`,
  );
});
