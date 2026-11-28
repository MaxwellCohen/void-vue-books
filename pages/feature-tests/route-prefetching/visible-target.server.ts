import { defineHandler } from "void";
import type { InferProps } from "void";

export const prerender = false;
export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ marker: "FT_PREFETCH_VISIBLE_TARGET" }));
