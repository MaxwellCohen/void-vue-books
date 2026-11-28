<script setup lang="ts">
import type { Props } from "./hover-target.server";

defineProps<Props>();
</script>

<template>
  <div class="p-6">
    <h1>Hover target</h1>
    <p id="target">{{ marker }}</p>
  </div>
</template>
