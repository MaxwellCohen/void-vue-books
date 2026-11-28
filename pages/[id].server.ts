import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import type { BookDetails } from "../src/features/book/book-types";
import { applyApiDelay } from "../src/server/api-delay";
import { getBookById } from "../src/server/book-queries";

type Status = "ok" | "not-found" | "error";

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  await applyApiDelay(c.req.queries());
  try {
    const book: BookDetails | null = await getBookById(c.req.param("id") ?? "");
    return { book, status: "ok" as Status };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Book not found" || message === "Invalid book ID") {
      c.status(404);
      return { book: null as BookDetails | null, status: "not-found" as Status };
    }
    console.error(error);
    c.status(500);
    return { book: null as BookDetails | null, status: "error" as Status };
  }
});

export const head = defineHead<Props>((_c, props) => ({
  title: props.book ? props.book.title : props.status === "not-found" ? "Book not found" : "Book",
}));
