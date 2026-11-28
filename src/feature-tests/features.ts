// Framework Compare feature ids, the label this port claims, and what the sub-page shows.
export const FEATURES = [
  ["css-inlining", "manual", "Route CSS inlined as a <style> tag from a Vite ?inline import"],
  ["font-optimization", "third-party", "Self-hosted Geist via Fontsource, font-display: swap, preload link from head()"],
  ["image-pipeline", "third-party", "vite-imagetools srcset (webp) with hand-written width/height/loading"],
  ["caching", "first-party", "Link prefetch + cacheFor: loader data reused within the TTL"],
  ["route-prefetching", "first-party", "Link prefetch on hover and when visible"],
  ["islands", "first-party", "*.island.vue page with one island: 'load' component"],
  ["render-modes", "first-party", "SSG (output: static), per-request SSR (prerender = false), client-only (ssr = false)"],
  ["reactivity", "first-party", "Vue ref; only the reading component re-renders"],
  ["bundle-analysis", "third-party", "rollup-plugin-visualizer (ANALYZE=1 npm run build)"],
  ["third-party-scripts", "manual", "Deferred <script> added through head()"],
  ["multi-host-deployment", "first-party", "target: node | bun | deno | cloudflare"],
  ["streaming-ssr", "first-party", "defer() loader value streamed after the shell"],
  ["early-hints", "manual", "Preload Link header from routing.headers (no 103)"],
] as const;
