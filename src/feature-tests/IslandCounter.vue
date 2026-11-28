<script setup lang="ts">
import { ref } from "vue";

const count = ref(0);
</script>

<template>
  <section id="island" class="border-divider rounded border p-4">
    <h2>Interactive island</h2>
    <button id="island-button" type="button" class="rounded border px-3 py-1" @click="count++">
      Clicked <span id="island-count">{{ count }}</span>
    </button>
  </section>
</template>
