import { expect, test } from "@playwright/test";
import { evidence } from "./helpers";

test("route CSS is inlined in a <style> tag and not linked", async ({ page, request }, testInfo) => {
  const html = await (await request.get("/feature-tests/css-inlining")).text();

  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]!);
  const inline = styles.filter((css) => css.includes(".ft-inline-marker"));
  expect(inline.length, "inline <style> with the route CSS").toBeGreaterThan(0);

  const hrefs = [...html.matchAll(/<link[^>]*rel="?stylesheet"?[^>]*>/g)].map((m) => m[0].match(/href="([^"]+)"/)?.[1] ?? "");
  for (const href of hrefs) {
    const css = await (await request.get(href)).text();
    expect(css, `linked stylesheet ${href} must not carry the route CSS`).not.toContain("ft-inline-marker");
  }

  await page.goto("/feature-tests/css-inlining");
  await expect(page.locator("#inline-target")).toHaveCSS("color", "rgb(1, 2, 3)");

  evidence(
    testInfo,
    `SSR HTML has ${styles.length} inline <style>, route CSS in ${inline.length}; ${hrefs.length} <link rel=stylesheet> (${hrefs.join(", ")}: app-wide Tailwind, none contains the route CSS); computed color applied`,
  );
});
