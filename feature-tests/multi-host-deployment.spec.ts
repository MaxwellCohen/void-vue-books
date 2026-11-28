import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { evidence, ROOT, run } from "./helpers";

// node last so dist/ is the node build afterwards (run.mjs rebuilds anyway).
const TARGETS = [
  { target: "cloudflare", command: "npx vite build", expected: ["dist/ssr/index.js", "dist/ssr/wrangler.json", "dist/client"], entry: "cloudflare:workers" },
  // Bun's build must run under Bun: Void prerenders (output: "static") in a child process of the
  // current runtime, and under Node the Bun SSG adapter throws "Bun is not defined".
  { target: "bun", command: "bunx --bun vite build", expected: ["dist/ssr/index.js", "dist/ssr/app.js", "dist/client"], entry: "Bun.serve" },
  { target: "node", command: "npx vite build", expected: ["dist/ssr/index.js", "dist/ssr/app.js", "dist/client"], entry: "@hono/node-server" },
];

async function smoke(command: string, args: string[], port: string) {
  const child = spawn(command, args, { cwd: ROOT, env: { ...process.env, PORT: port, POSTGRES_URL: "" }, stdio: "ignore" });
  try {
    for (let i = 0; i < 50; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/5333265`);
        if (res.ok) return res.status;
      } catch {}
      await new Promise((r) => setTimeout(r, 200));
    }
    return 0;
  } finally {
    child.kill();
  }
}

test("Void targets build for several hosts", async ({}, testInfo) => {
  test.setTimeout(10 * 60_000);
  const built: string[] = [];
  for (const { target, command, expected, entry } of TARGETS) {
    rmSync(join(ROOT, "dist"), { force: true, recursive: true });
    run(command, { VOID_TARGET: target });
    for (const path of expected) expect(existsSync(join(ROOT, path)), `${target}: ${path}`).toBe(true);
    const code = readFileSync(join(ROOT, "dist/ssr/index.js"), "utf8");
    expect(code, `${target} entry`).toContain(entry);
    let note = "";
    if (target === "bun") note = ` (bun dist/ssr/index.js → ${await smoke("bun", ["dist/ssr/index.js"], "4323")})`;
    if (target === "cloudflare") {
      const wrangler = JSON.parse(readFileSync(join(ROOT, "dist/ssr/wrangler.json"), "utf8")) as { main?: string };
      note = ` (wrangler.json main=${wrangler.main})`;
    }
    built.push(`${target}: ${expected[0]}${note}`);
  }
  expect(built.find((b) => b.startsWith("bun"))).toContain("→ 200");
  evidence(testInfo, `built ${built.join("; ")}; deno not installed here, not built`);
});
