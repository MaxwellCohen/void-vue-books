<script setup lang="ts">
const renderedAt = new Date().toISOString();
</script>

<template>
  <div class="p-6">
    <h1>Render mode: client</h1>
    <p>Rendered in the browser at <span id="rendered-at">{{ renderedAt }}</span></p>
  </div>
</template>
