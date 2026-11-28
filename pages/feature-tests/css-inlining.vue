<script setup lang="ts">
// Manual: Void has no CSS-inlining option. Vite's `?inline` import returns the CSS as a string
// (no <link> is emitted for it) and the page renders it into a <style> tag during SSR.
import css from "../../src/feature-tests/inline.css?inline";
import InlineStyle from "../../src/feature-tests/InlineStyle";
</script>

<template>
  <div class="p-6">
    <InlineStyle id="ft-inline-style" :css="css" />
    <h1>CSS inlining</h1>
    <p id="inline-target" class="ft-inline-marker">This text is styled by CSS inlined into the HTML.</p>
  </div>
</template>
