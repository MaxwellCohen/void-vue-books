<script setup lang="ts">
import type { Props } from "./visible-target.server";

defineProps<Props>();
</script>

<template>
  <div class="p-6">
    <h1>Visible target</h1>
    <p id="target">{{ marker }}</p>
  </div>
</template>
