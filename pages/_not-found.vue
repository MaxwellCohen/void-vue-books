<script setup lang="ts">
import UiButton from "../src/components/ui/Button.vue";
import UiEmptyState from "../src/components/ui/EmptyState.vue";
</script>

<template>
  <UiEmptyState body="That page isn't in the catalog." title="Page not found">
    <UiButton class="mt-1" href="/" variant="secondary">
      Back to the shelf
    </UiButton>
  </UiEmptyState>
</template>
