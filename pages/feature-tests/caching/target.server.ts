import { defineHandler } from "void";
import type { InferProps } from "void";

export const prerender = false;
let hits = 0;

export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ renderedAt: new Date().toISOString(), hit: ++hits }));
