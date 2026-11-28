import { defer, defineHandler } from "void";
import type { InferProps } from "void";

export const prerender = false;
export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({
  fast: "FT_STREAM_FAST_VALUE",
  slow: defer(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return "FT_STREAM_SLOW_VALUE";
  }),
}));
