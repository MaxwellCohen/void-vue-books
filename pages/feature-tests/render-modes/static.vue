<script setup lang="ts">
// No .server.ts companion: with output: "static" (void.config.ts) this page is written to
// dist/client/feature-tests/render-modes/static.html at build time and served as a file.
// (A page with a .server.ts companion is still rendered per request even when prerendered.)
const renderedAt = import.meta.env.SSR
  ? new Date().toISOString()
  : (document.getElementById("rendered-at")?.textContent ?? "");
</script>

<template>
  <div class="p-6">
    <h1>Render mode: static</h1>
    <p>Rendered at <span id="rendered-at">{{ renderedAt }}</span></p>
  </div>
</template>
