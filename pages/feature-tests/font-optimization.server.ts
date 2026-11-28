import { defineHead } from "void";
// Same file the Fontsource @font-face (src/main.css) points at, so Vite gives it the same hashed URL.
import geistLatin from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url";

export const head = defineHead(() => ({
  title: "Font optimization",
  link: [{ rel: "preload", href: geistLatin, as: "font", type: "font/woff2", crossorigin: "" }],
}));
