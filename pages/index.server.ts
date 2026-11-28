import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import { toBookFilters, toBookQuery } from "../src/features/book/book-utils";
import { applyApiDelay } from "../src/server/api-delay";
import { getBooksCount, getBooksPage } from "../src/server/book-queries";

// Search/filter/page come from the query string, so the list is rendered per request
// (void.config.ts sets output: "static" for the feature-tests render-modes demo).
export const prerender = false;

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const params = await applyApiDelay(c.req.queries());
  const query = toBookQuery(params);
  try {
    const [books, total] = await Promise.all([
      getBooksPage(query),
      getBooksCount(toBookFilters(query)),
    ]);
    return { books, total, searchParams: params, error: null as string | null };
  } catch (error) {
    console.error(error);
    c.status(500);
    return {
      books: [],
      total: 0,
      searchParams: params,
      error: "The catalog query failed." as string | null,
    };
  }
});

export const head = defineHead(() => ({ title: "Books" }));
