import { defineHandler } from "void";
import type { InferProps } from "void";

// Opt out of build-time prerendering: rendered on every request.
export const prerender = false;
export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ renderedAt: new Date().toISOString(), mode: "ssr" }));
