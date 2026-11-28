<script setup lang="ts">
import { Link } from "@void/vue";
import type { Props } from "./target.server";

defineProps<Props>();
</script>

<template>
  <div class="p-6">
    <h1>Cached target</h1>
    <p>Loader hit <span id="hit">{{ hit }}</span> at <span id="rendered-at">{{ renderedAt }}</span></p>
    <Link id="back-link" href="/feature-tests/caching" class="text-accent underline">Back</Link>
  </div>
</template>
