import tailwindcss from "@tailwindcss/vite";
import { voidVue } from "@void/vue/plugin";
import { visualizer } from "rollup-plugin-visualizer";
import { voidPlugin } from "void";
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";

export default defineConfig({
  plugins: [
    voidPlugin(),
    voidVue(),
    tailwindcss(),
    // Third-party: build-time responsive images (`?w=…&format=webp&as=srcset`), see /feature-tests/image-pipeline.
    imagetools(),
    // Third-party: bundle report, only when ANALYZE=1 (feature-tests/bundle-analysis.spec.ts).
    process.env.ANALYZE
      ? visualizer({ filename: process.env.ANALYZE_FILE ?? "dist/stats.html", template: "treemap", gzipSize: true })
      : null,
  ],
  server: { port: 4320, strictPort: true },
  preview: { port: 4320, strictPort: true },
});
