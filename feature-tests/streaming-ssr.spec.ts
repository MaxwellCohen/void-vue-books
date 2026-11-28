import { request as httpRequest } from "node:http";
import { expect, test } from "@playwright/test";
import { evidence } from "./helpers";

type Chunk = { at: number; text: string };

function readChunks(url: string) {
  return new Promise<Chunk[]>((resolve, reject) => {
    const t0 = Date.now();
    const chunks: Chunk[] = [];
    httpRequest(url, (res) => {
      res.on("data", (c: Buffer) => chunks.push({ at: Date.now() - t0, text: c.toString() }));
      res.on("end", () => resolve(chunks));
    })
      .on("error", reject)
      .end();
  });
}

test("defer()ed loader value streams after the shell in one response", async ({ page, baseURL }, testInfo) => {
  const chunks = await readChunks(`${baseURL}/feature-tests/streaming-ssr`);
  const firstFast = chunks.find((c) => c.text.includes("FT_STREAM_FAST_VALUE"));
  const firstSlow = chunks.find((c) => c.text.includes("FT_STREAM_SLOW_VALUE"));
  expect(firstFast, "shell with fast data").toBeTruthy();
  expect(firstSlow, "slow value in the same response").toBeTruthy();
  expect(firstFast!.text, "shell chunk does not wait for slow data").not.toContain("FT_STREAM_SLOW_VALUE");
  expect(firstFast!.at).toBeLessThan(1000);
  expect(firstSlow!.at).toBeGreaterThanOrEqual(1400);

  await page.goto("/feature-tests/streaming-ssr");
  await expect(page.locator("#slow")).toHaveText("FT_STREAM_SLOW_VALUE", { timeout: 10_000 });

  evidence(
    testInfo,
    `${chunks.length} chunks: shell + fast value at ${firstFast!.at}ms (pending fallback), slow value at ${firstSlow!.at}ms in the same response (1500ms defer); browser swapped in the value`,
  );
});
