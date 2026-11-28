<script setup lang="ts">
// First-party: Void island page (`*.island.vue`). Only components imported with the
// `island` import attribute hydrate; everything else is static HTML.
import IslandCounter from "../../src/feature-tests/IslandCounter.vue" with { island: "load" };
import StaticPanel from "../../src/feature-tests/StaticPanel.vue";
</script>

<template>
  <div class="flex flex-col gap-4 p-6">
    <h1>Islands</h1>
    <StaticPanel />
    <IslandCounter />
  </div>
</template>
