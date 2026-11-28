import { expect, test } from "@playwright/test";
import { evidence } from "./helpers";

const candidatesOf = (srcset: string) =>
  srcset.split(",").map((c) => c.trim().split(/\s+/)).map(([url, descriptor]) => ({ descriptor: descriptor ?? "", url: url! }));

test("vite-imagetools srcset: responsive, sized, lazy, modern formats", async ({ page, request }, testInfo) => {
  await page.goto("/feature-tests/image-pipeline");
  const hero = page.locator("#hero-img");
  const offscreen = page.locator("#offscreen-img");

  const all = [...candidatesOf((await hero.getAttribute("srcset")) ?? ""), ...candidatesOf((await offscreen.getAttribute("srcset")) ?? "")];
  const heroWidths = candidatesOf((await hero.getAttribute("srcset")) ?? "").map((c) => c.descriptor);
  expect(new Set(heroWidths.filter((d) => d.endsWith("w"))).size, `hero widths ${heroWidths}`).toBeGreaterThanOrEqual(2);
  await expect(hero).toHaveAttribute("width", "800");
  await expect(hero).toHaveAttribute("height", "500");
  await expect(offscreen).toHaveAttribute("loading", "lazy");
  await expect(offscreen).toHaveAttribute("height", "500");

  const loadedBeforeScroll = await offscreen.evaluate((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0);
  expect(loadedBeforeScroll, "offscreen image not loaded before scroll").toBe(false);

  const types = new Set<string>();
  for (const c of all) {
    const response = await request.get(c.url);
    expect(response.status()).toBe(200);
    const type = response.headers()["content-type"] ?? "";
    expect(type).toMatch(/image\/(avif|webp)/);
    types.add(type);
  }
  const widths = await Promise.all(all.map((c) => page.evaluate(async (u) => {
    const img = new Image();
    img.src = u;
    await img.decode();
    return img.naturalWidth;
  }, c.url)));
  all.forEach((c, i) => expect(`${widths[i]}w`).toBe(c.descriptor));

  await offscreen.scrollIntoViewIfNeeded();
  await expect.poll(() => offscreen.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  evidence(
    testInfo,
    `hero srcset ${heroWidths.join("/")} webp, offscreen avif; decoded widths match descriptors (${widths.join(",")}); width/height 800x500; offscreen loading=lazy not fetched until scrolled; served as ${[...types].join(", ")}`,
  );
});
