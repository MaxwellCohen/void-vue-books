# Feature tests (Void 1.12.2 + Vue)

```bash
npm run test:features   # PORT defaults to 4322; bun dist/ssr/index.js smoke test uses 4323
```

`feature-tests/run.mjs`:

1. Runs the build-time specs (`bundle-analysis`, `multi-host-deployment`).
2. Builds for `target: "node"` (`vite build`) and serves it with `node dist/ssr/index.js`.
3. Checks that `/` and `/5333265` return 200.
4. Runs the runtime specs with Playwright (`@playwright/test`) and the system Chrome
   (`/home/maxc/.local/bin/google-chrome`; override it with `CHROME_PATH`).
5. Writes `results.json`.

The database variables are cleared, so the preview catalog is used. Pages live under `/feature-tests`, one sub-page per feature.

| Feature | Label | What the spec proves |
| --- | --- | --- |
| css-inlining | manual | A Vite `?inline` CSS import is rendered into a `<style>` tag by the page. The SSR HTML contains that CSS, no linked stylesheet contains it, and the computed color applies. |
| font-optimization | third-party | Fontsource Geist is self-hosted, and `@font-face` has `font-display: swap`. The `head()` preload `<link as=font>` points at the same file the page loads, and there are no Google Fonts requests. |
| image-pipeline | third-party | vite-imagetools produces a srcset with 3 webp widths (and avif for the offscreen image). The decoded widths match the descriptors, width/height are set, and the offscreen `loading=lazy` image is not fetched until it is scrolled into view. |
| caching | first-party | `Link prefetch="hover" cache-for="3s"`: a revisit within 3s shows the same loader counter and timestamp with 0 requests. After 3.5s the counter and timestamp are new. |
| route-prefetching | first-party | `Link prefetch="hover"` and `prefetch="visible"` fetch the target page chunk and loader data before the click. The click makes no new request. |
| islands | first-party | `*.island.vue` page. The static component's marker is in the HTML but in none of the JS the page loads. The `island: "load"` counter hydrates and works. |
| render-modes | first-party | Per-request SSR (`prerender = false`, the timestamp changes) and client-only (`ssr = false`, no SSR markup). `output: "static"` writes the SSG HTML, but the node server re-renders that page instead of serving the file (recorded in the evidence). |
| reactivity | first-party | A Vue `ref` is owned by the page and read in a child. The page render count stays at 1, and only the child re-renders. |
| bundle-analysis | third-party | `ANALYZE=1 vite build` with rollup-plugin-visualizer writes `dist/stats.html`. |
| third-party-scripts | manual | A `head()` script with `defer` loads a stand-in third-party script. It is not parser-blocking and runs with `readyState=interactive`. |
| multi-host-deployment | first-party | `VOID_TARGET` = cloudflare, bun (built with `bunx --bun`, then smoke-tested with `bun`) and node all build, and the expected outputs exist. Deno is not installed here. |
| streaming-ssr | first-party | A `defer()` value (1.5s): the shell with the fast data arrives in the first chunk (under 1s), and the slow value arrives in the same response at about 1.5s. |
| early-hints | manual | `routing.headers` sends `Link: <…>; rel=preload`. No 103 response is sent (the node server has no Early Hints). |
