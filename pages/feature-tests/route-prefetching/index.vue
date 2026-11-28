<script setup lang="ts">
// First-party: Link `prefetch` strategies (@void/vue): 'hover' and 'visible'.
import { Link } from "@void/vue";
</script>

<template>
  <div class="p-6">
    <h1>Route prefetching</h1>
    <Link id="hover-link" href="/feature-tests/route-prefetching/hover-target" prefetch="hover" class="text-accent underline">
      Hover target (prefetch="hover")
    </Link>
    <div style="height: 2500px" aria-hidden="true"></div>
    <Link id="visible-link" href="/feature-tests/route-prefetching/visible-target" prefetch="visible" class="text-accent underline">
      Visible target (prefetch="visible")
    </Link>
  </div>
</template>
