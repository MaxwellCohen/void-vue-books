<script setup lang="ts">
import { FEATURES } from "../../src/feature-tests/features";
</script>

<template>
  <div class="mx-auto w-full max-w-3xl p-6">
    <h1 class="mb-2">Feature tests (Void + Vue)</h1>
    <p class="text-muted mb-6 text-sm">
      Each page implements one Framework Compare feature. <code>feature-tests/*.spec.ts</code> proves it
      against the production build (<code>npm run test:features</code>).
    </p>
    <ul class="flex flex-col gap-3">
      <li v-for="[id, label, summary] in FEATURES" :key="id">
        <a :href="`/feature-tests/${id}`" class="text-accent font-medium underline">{{ id }}</a>
        <span class="text-muted ml-2 text-xs uppercase">{{ label }}</span>
        <p class="text-sm">{{ summary }}</p>
      </li>
    </ul>
  </div>
</template>
