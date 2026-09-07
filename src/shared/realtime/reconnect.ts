/** Backoff exponencial com jitter (evita thundering herd). */

const DEFAULT_BASE_MS = 800;
const DEFAULT_MAX_MS = 30_000;
const JITTER_RATIO = 0.25;

export function computeReconnectDelayMs(
  attempt: number,
  baseMs = DEFAULT_BASE_MS,
  maxMs = DEFAULT_MAX_MS,
): number {
  if (attempt <= 0) {
    return 0;
  }
  const exp = Math.min(maxMs, baseMs * 2 ** Math.min(attempt - 1, 16));
  const jitter = exp * JITTER_RATIO * Math.random();
  return Math.floor(Math.min(maxMs, exp * (1 - JITTER_RATIO / 2) + jitter));
}

export function sleep(ms: number, signal: AbortSignal): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      const err = new Error("Aborted");
      err.name = "AbortError";
      reject(err);
      return;
    }
    const t = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      const err = new Error("Aborted");
      err.name = "AbortError";
      reject(err);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
