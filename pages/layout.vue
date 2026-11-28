<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import "../src/main.css";
import BookMobileBookSidebar from "../src/components/book/MobileBookSidebar.vue";
import BookMobileBookSidebarTrigger from "../src/components/book/MobileBookSidebarTrigger.vue";
import BookSearch from "../src/components/book/BookSearch.vue";
import BookSidebar from "../src/components/book/BookSidebar.vue";
import { initThemeClient } from "../src/composables/useTheme";

let cleanup: (() => void) | undefined;
onMounted(() => {
  cleanup = initThemeClient();
});
onBeforeUnmount(() => cleanup?.());
</script>

<template>
  <BookMobileBookSidebar>
    <template #sidebar>
      <BookSidebar id-prefix="mobile" mobile />
    </template>

    <div class="group flex min-h-dvh">
      <aside
        class="border-divider bg-surface dark:border-divider-dark dark:bg-surface-dark sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r px-5 py-5 md:flex"
      >
        <BookSidebar id-prefix="desktop" />
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header
          class="border-divider bg-surface/80 dark:border-divider-dark dark:bg-surface-dark/80 sticky top-0 z-20 flex items-center gap-2 border-b px-4 py-3 backdrop-blur-md backdrop-saturate-150 sm:gap-3 sm:px-6"
        >
          <BookMobileBookSidebarTrigger />
          <BookSearch />
        </header>

        <main class="flex min-w-0 flex-1 flex-col">
          <slot />
        </main>
      </div>
    </div>
  </BookMobileBookSidebar>
</template>
