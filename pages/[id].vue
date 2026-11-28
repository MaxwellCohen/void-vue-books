<script setup lang="ts">
import { useRouter } from "@void/vue";
import BookBackToBooksLink from "../src/components/book/BackToBooksLink.vue";
import BookDetail from "../src/components/book/BookDetail.vue";
import UiButton from "../src/components/ui/Button.vue";
import UiEmptyState from "../src/components/ui/EmptyState.vue";
import UiErrorState from "../src/components/ui/ErrorState.vue";
import type { Props } from "./[id].server";

const props = defineProps<Props>();
const router = useRouter();
</script>

<template>
  <div class="flex flex-1 flex-col px-4 py-5 sm:px-6">
    <BookBackToBooksLink class="mb-6" />

    <UiEmptyState
      v-if="props.status === 'not-found'"
      body="We couldn't find a book with that id."
      title="Book not found"
    >
      <UiButton class="mt-1" href="/" variant="secondary">
        Back to the shelf
      </UiButton>
    </UiEmptyState>

    <UiErrorState
      v-else-if="props.status === 'error' || !props.book"
      body="We couldn't load this book's details."
      title="Can't load book"
    >
      <UiButton
        class="mt-1"
        size="sm"
        variant="secondary"
        @click="router.refresh()"
      >
        Try again
      </UiButton>
    </UiErrorState>

    <BookDetail v-else :book="props.book" />
  </div>
</template>
