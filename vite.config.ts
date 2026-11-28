import tailwindcss from "@tailwindcss/vite";
import { voidVue } from "@void/vue/plugin";
import { voidPlugin } from "void";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [voidPlugin(), voidVue(), tailwindcss()],
  server: { port: 4320, strictPort: true },
  preview: { port: 4320, strictPort: true },
});
