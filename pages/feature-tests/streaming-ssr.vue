<script setup lang="ts">
// First-party: defer() in the loader; the shell streams first, the value follows when ready.
import type { Props } from "./streaming-ssr.server";

defineProps<Props>();
</script>

<template>
  <div class="p-6">
    <h1>Streaming SSR</h1>
    <p id="fast">{{ fast }}</p>
    <p v-if="slow.loading" id="slow-pending">Loading slow value…</p>
    <p v-else-if="slow.error" id="slow-error">Failed</p>
    <p v-else id="slow">{{ slow.value }}</p>
  </div>
</template>
