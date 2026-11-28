import {
  getApiDelayMs,
  MAX_API_DELAY_MS,
  parseSearchParams,
  type RawSearchParams,
} from "../url-state";
import { delay } from "../utils";

/** `?delay=` from the UI wins; otherwise API_DELAY_MS. Capped at MAX_API_DELAY_MS. */
export async function applyApiDelay(query: RawSearchParams) {
  const params = parseSearchParams(query);
  const uiMs = getApiDelayMs(params);
  const envMs = Number(process.env.API_DELAY_MS || 0);
  const ms =
    uiMs > 0
      ? uiMs
      : Number.isFinite(envMs)
        ? Math.min(MAX_API_DELAY_MS, Math.max(0, envMs))
        : 0;
  if (ms > 0) await delay(ms);
  return params;
}
