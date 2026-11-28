import { defineConfig } from "void/config";

export default defineConfig({
  // Build a standalone Node server (dist/ssr/index.js, Hono + @hono/node-server).
  // VOID_TARGET lets feature-tests/multi-host-deployment.spec.ts build the other targets.
  target: (process.env.VOID_TARGET ?? "node") as "node" | "bun" | "deno" | "cloudflare",
  // Build-time SSG for pages without a loader; pages that need per-request data opt out
  // with `export const prerender = false` (see /feature-tests/render-modes).
  output: "static",
  routing: {
    // Catalog hrefs are built from query strings at runtime, so links stay plain strings.
    typedRoutes: false,
    // Manual preload Link header for /feature-tests/early-hints (Void has no 103 Early Hints API).
    headers: {
      "/feature-tests/early-hints": [
        "Link: </feature-tests/early-hint.svg>; rel=preload; as=image",
      ],
    },
  },
  head: {
    titleTemplate: "%s · Void Vue Books",
    htmlAttrs: { lang: "en" },
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    link: [
      { rel: "icon", href: "/favicon.ico" },
    ],
    script: [
      {
        innerHTML: `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((t==="system"||!t)&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`,
      },
    ],
  },
});
