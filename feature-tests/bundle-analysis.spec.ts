import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { evidence, ROOT, run } from "./helpers";

test("ANALYZE=1 build writes a rollup-plugin-visualizer report", async ({}, testInfo) => {
  test.setTimeout(5 * 60_000);
  const report = join(ROOT, "dist/stats.html");
  rmSync(report, { force: true });

  run("npx vite build", { ANALYZE: "1" });

  expect(existsSync(report), "dist/stats.html").toBe(true);
  const html = readFileSync(report, "utf8");
  expect(statSync(report).size).toBeGreaterThan(10_000);
  expect(html).toContain("vue.runtime");

  evidence(testInfo, `ANALYZE=1 vite build wrote dist/stats.html (${statSync(report).size} B treemap, lists vue.runtime and app chunks)`);
});
