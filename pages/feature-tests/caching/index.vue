<script setup lang="ts">
// First-party: Link `prefetch` + `cacheFor` (@void/vue). The prefetched loader response is kept in
// the client page cache for 3 s; navigations inside that window reuse it without a request.
import { Link } from "@void/vue";
</script>

<template>
  <div class="p-6">
    <h1>Caching</h1>
    <p class="mb-4 text-sm">The target loader returns a server timestamp and a counter.</p>
    <Link id="cached-link" href="/feature-tests/caching/target" prefetch="hover" cache-for="3s" class="text-accent underline">
      Open cached target (cacheFor 3s)
    </Link>
  </div>
</template>
