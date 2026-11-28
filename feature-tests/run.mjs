// Runs the Framework Compare feature tests and writes feature-tests/results.json.
// 1. "build" project: build-time specs (bundle report, multi-target builds).
// 2. Production node build (`vite build`), served with `node dist/ssr/index.js` on PORT (default 4322).
// 3. "runtime" project against that server.
import { execSync, spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIR = join(ROOT, "feature-tests");
const PORT = process.env.PORT ?? "4322";
const env = { ...process.env, DATABASE_URL: "", POSTGRES_URL: "", PORT, VOID_TARGET: "node" };
const D = "https://void.cloud";

// featureId → [label this port claims, method (API + docs URL)]
const FEATURES = {
  "css-inlining": ["manual", `Vite \`?inline\` CSS import rendered into <style> by the page; Void documents no CSS inlining option (${D}/reference/config)`],
  "font-optimization": ["third-party", `@fontsource-variable/geist (Fontsource) in main.css + preload <link> from page head() (${D}/guide/pages-routing/head); Void has no font API`],
  "image-pipeline": ["third-party", `vite-imagetools \`?w=400;800;1200&format=webp&as=srcset\` + hand-written width/height/loading; Void has no image component (${D}/guide/edge/static-assets)`],
  caching: ["first-party", `@void/vue Link prefetch + cacheFor="3s" client page cache (${D}/reference/api/pages#prefetching); server ISR (routing.revalidate) is Cloudflare-only (${D}/guide/edge/revalidation)`],
  "route-prefetching": ["first-party", `@void/vue <Link prefetch="hover"> and prefetch="visible" (${D}/reference/api/pages#prefetching)`],
  islands: ["first-party", `*.island.vue page + import ... with { island: "load" } (${D}/guide/pages-routing/islands)`],
  "render-modes": ["first-party", `output: "static" SSG, per-page prerender = false SSR, ssr = false client-only (${D}/guide/ssg, ${D}/guide/ssr)`],
  reactivity: ["first-party", `Vue ref (adapter UI library built-in) provided by the page, read only in a child (${D}/guide/pages-routing/overview)`],
  "bundle-analysis": ["third-party", `rollup-plugin-visualizer in vite.config.ts behind ANALYZE=1; Void documents no analyzer (${D}/reference/cli)`],
  "third-party-scripts": ["manual", `<script defer> added through page head() script descriptor (${D}/guide/pages-routing/head); no Void script-loading API`],
  "multi-host-deployment": ["first-party", `void.config target: cloudflare | bun | node (deno also documented) (${D}/reference/config#target, ${D}/integrations/nodejs-bun-deno)`],
  "streaming-ssr": ["first-party", `loader defer() deferred prop, Vue Deferred {loading,value} (${D}/guide/pages-routing/loaders#deferred-props)`],
  "early-hints": ["manual", `routing.headers adds "Link: <…>; rel=preload" to the page (${D}/guide/edge/headers); no 103 Early Hints support documented`],
};

function playwright(project) {
  const out = join(DIR, `.report-${project}.json`);
  rmSync(out, { force: true });
  try {
    execSync(`npx playwright test -c feature-tests/playwright.config.ts --project=${project} --reporter=list,json`, {
      cwd: ROOT,
      env: { ...env, PLAYWRIGHT_JSON_OUTPUT_NAME: out, PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: "1" },
      stdio: "inherit",
    });
  } catch {
    // Failures are recorded in the JSON report.
  }
  return JSON.parse(readFileSync(out, "utf8"));
}

async function waitForServer(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`server did not start at ${url}`);
}

const specsOf = (suite) => [
  ...(suite.specs ?? []).map((spec) => ({ file: spec.file ?? suite.file, spec })),
  ...(suite.suites ?? []).flatMap(specsOf),
];

const clean = (text) =>
  text?.replace(/\u001b\[[0-9;]*m/g, "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 3).join(" ");

const results = {};
function record(report) {
  for (const { file, spec } of report.suites.flatMap(specsOf)) {
    const featureId = file.replace(/^.*\//, "").replace(/\.spec\.ts$/, "");
    const test = spec.tests[0];
    const result = test.results.at(-1);
    const passed = result?.status === "passed";
    const evidence = (test.annotations ?? result?.annotations ?? []).find((a) => a.type === "evidence")?.description;
    const [claimedLabel, method] = FEATURES[featureId];
    results[featureId] = {
      claimedLabel,
      status: passed ? "pass" : "fail",
      method,
      evidence: passed ? evidence : `FAILED: ${clean(result?.error?.message) ?? result?.status}`,
      test: `feature-tests/${featureId}.spec.ts`,
    };
  }
}

record(playwright("build"));

execSync("npx vite build", { cwd: ROOT, env, stdio: "inherit" });
const server = spawn("node", ["dist/ssr/index.js"], { cwd: ROOT, env, stdio: "inherit" });
try {
  await waitForServer(`http://127.0.0.1:${PORT}/feature-tests`);
  for (const path of ["/", "/5333265"]) {
    const res = await fetch(`http://127.0.0.1:${PORT}${path}`);
    if (!res.ok) throw new Error(`book page ${path} returned ${res.status}`);
  }
  record(playwright("runtime"));
} finally {
  server.kill();
}

const ordered = Object.fromEntries(
  Object.entries(FEATURES).map(([id, [claimedLabel, method]]) => [
    id,
    results[id] ?? { claimedLabel, status: "fail", method, evidence: "spec did not run", test: `feature-tests/${id}.spec.ts` },
  ]),
);

writeFileSync(
  join(DIR, "results.json"),
  `${JSON.stringify(
    {
      framework: "void-vue",
      repo: "void-vue-books",
      commit: execSync("git rev-parse HEAD", { cwd: ROOT, encoding: "utf8" }).trim(),
      ranAt: new Date().toISOString(),
      results: ordered,
    },
    null,
    2,
  )}\n`,
);
console.log(Object.entries(ordered).map(([id, r]) => `${r.status.padEnd(5)} ${id}`).join("\n"));
if (Object.values(ordered).some((r) => r.status !== "pass")) process.exitCode = 1;
