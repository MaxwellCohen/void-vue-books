import { useRouter } from "@void/vue";
import { computed } from "vue";
import type { SearchParams } from "../url-state";
import {
  parseSearchParams,
  stringifySearchParams,
  withFilters,
  withPage,
} from "../url-state";

function toQueryObject(params: SearchParams): Record<string, string> {
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query[key] = value;
  }
  return query;
}

/** Catalog filters live in the URL. Void's router exposes the current query reactively. */
export function useCatalogParams() {
  const router = useRouter();

  const searchParams = computed(() =>
    parseSearchParams(Object.fromEntries(router.query)),
  );

  async function commit(
    next: SearchParams,
    options: { replace?: boolean; path?: string } = {},
  ) {
    const query = stringifySearchParams(next);
    const path = options.path ?? router.path;
    await router.visit(query ? `${path}?${query}` : path, {
      replace: options.replace ?? true,
      preserveScroll: true,
    });
  }

  async function patchFilters(
    patch: Partial<SearchParams>,
    options: { replace?: boolean } = {},
  ) {
    await commit(withFilters(searchParams.value, patch), options);
  }

  async function setPage(page: number) {
    await commit(withPage(searchParams.value, page), { replace: false });
  }

  async function setDelay(ms: number) {
    const next = { ...searchParams.value };
    if (ms <= 0) delete next.delay;
    else next.delay = String(ms);
    await commit(next);
  }

  return {
    searchParams,
    commit,
    patchFilters,
    setPage,
    setDelay,
    toQueryObject,
  };
}
