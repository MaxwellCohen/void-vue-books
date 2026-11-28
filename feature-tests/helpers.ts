import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Page, TestInfo } from "@playwright/test";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** One-line evidence string copied into results.json by run.mjs. */
export function evidence(testInfo: TestInfo, text: string) {
  testInfo.annotations.push({ description: text, type: "evidence" });
}

/** Wait until the Void Vue app has hydrated (the client entry sets data-hydrated on #app). */
export async function waitForHydration(page: Page) {
  await page.waitForSelector("#app[data-hydrated]", { state: "attached" });
}

/** Run a command in the repo root with the preview catalog (no database). */
export function run(command: string, env: Record<string, string> = {}) {
  return execSync(command, {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, DATABASE_URL: "", POSTGRES_URL: "", ...env },
    stdio: "pipe",
  });
}
