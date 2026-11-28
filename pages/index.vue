<script setup lang="ts">
import { useNavigation, useRouter } from "@void/vue";
import { computed } from "vue";
import BookGrid from "../src/components/book/BookGrid.vue";
import BookPagination from "../src/components/book/BookPagination.vue";
import UiButton from "../src/components/ui/Button.vue";
import UiErrorState from "../src/components/ui/ErrorState.vue";
import type { Props } from "./index.server";

const props = defineProps<Props>();

const router = useRouter();
const navigation = useNavigation();
const pending = computed(() => navigation.state === "loading");

function retry() {
  void router.refresh();
}
</script>

<template>
  <UiErrorState
    v-if="props.error"
    body="The catalog query failed. Check your database connection and try again."
    title="Can't load books"
  >
    <UiButton class="mt-1" size="sm" variant="secondary" @click="retry">
      Try again
    </UiButton>
  </UiErrorState>

  <div v-else class="flex min-h-0 flex-1 flex-col">
    <div
      class="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6"
    >
      <div
        :aria-busy="pending ? 'true' : undefined"
        :data-pending="pending ? '' : undefined"
        class="transition-opacity duration-200 ease-out data-[pending]:opacity-60 group-has-[[data-filtering]]:opacity-60"
      >
        <BookGrid :books="props.books" :search-params="props.searchParams" />
      </div>
    </div>
    <footer
      class="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6"
    >
      <BookPagination
        :search-params="props.searchParams"
        :total-results="props.total"
      />
    </footer>
  </div>
</template>
