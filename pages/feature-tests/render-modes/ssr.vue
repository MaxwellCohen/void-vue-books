<script setup lang="ts">
import type { Props } from "./ssr.server";

defineProps<Props>();
</script>

<template>
  <div class="p-6">
    <h1>Render mode: {{ mode }}</h1>
    <p>Rendered at <span id="rendered-at">{{ renderedAt }}</span></p>
  </div>
</template>
