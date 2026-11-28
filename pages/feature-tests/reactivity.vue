<script setup lang="ts">
// First-party: Vue ref. The page owns the state but never reads it in its own template,
// so only the effect that reads it (BoundText's render) re-runs.
import { onMounted, onUpdated, provide, ref } from "vue";
import BoundText from "../../src/feature-tests/BoundText.vue";
import { FT_COUNT_KEY, ftStats } from "../../src/feature-tests/reactivity-stats";

ftStats.pageSetup += 1;
ftStats.pageRenders = 1;
onUpdated(() => (ftStats.pageRenders += 1));
onMounted(() => ((window as unknown as { __ftReactivity: typeof ftStats }).__ftReactivity = ftStats));

const count = ref(0);
provide(FT_COUNT_KEY, count);
const increment = () => (count.value += 1);
</script>

<template>
  <div class="p-6">
    <h1>Reactivity</h1>
    <button id="increment" type="button" class="rounded border px-3 py-1" @click="increment">+1</button>
    <BoundText />
  </div>
</template>
