<script setup lang="ts">
// Third-party: vite-imagetools resizes and re-encodes at build time. Void has no image component,
// so width/height/sizes/loading are written by hand.
import heroSrcset from "../../src/feature-tests/cover.jpg?w=400;800;1200&format=webp&as=srcset";
import heroSrc from "../../src/feature-tests/cover.jpg?w=800&format=webp";
import lazySrcset from "../../src/feature-tests/cover.jpg?w=400;800&format=avif&as=srcset";
import lazySrc from "../../src/feature-tests/cover.jpg?w=800&format=avif";
</script>

<template>
  <div class="p-6">
    <h1>Image pipeline</h1>
    <img
      id="hero-img"
      :src="heroSrc"
      :srcset="heroSrcset"
      sizes="(max-width: 800px) 100vw, 800px"
      width="800"
      height="500"
      fetchpriority="high"
      alt="Generated cover (webp)"
      class="h-auto max-w-full"
    />
    <div style="height: 2500px" aria-hidden="true"></div>
    <img
      id="offscreen-img"
      :src="lazySrc"
      :srcset="lazySrcset"
      sizes="(max-width: 800px) 100vw, 800px"
      width="800"
      height="500"
      loading="lazy"
      decoding="async"
      alt="Generated cover (avif, lazy)"
      class="h-auto max-w-full"
    />
  </div>
</template>
