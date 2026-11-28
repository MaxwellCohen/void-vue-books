<script setup lang="ts">
// Imported without the island attribute: rendered to HTML only, no client JS.
const marker = "FT_ISLAND_STATIC_MARKER_7c2e";
</script>

<template>
  <section id="static-panel" class="border-divider rounded border p-4">
    <h2>Static panel</h2>
    <p>{{ marker }}</p>
  </section>
</template>
