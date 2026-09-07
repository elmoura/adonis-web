import { extractSseBlocks, joinSseData, parseSseBlock } from "./sse-parse";
import { computeReconnectDelayMs, sleep } from "./reconnect";
import { hermesFetch } from "../api/hermes-client";

export type SseConnectionState = "connecting" | "open" | "closed" | "error";

export type SseParsedEvent = {
  event: string;
  id: string;
  data: unknown;
};

export type SubscribeAuthenticatedSseOptions = {
  url: string;
  token: string;
  inactivityTimeoutMs?: number;
  onStateChange?: (state: SseConnectionState, err?: Error) => void;
  onEvent: (ev: SseParsedEvent) => void;
  /** Chamado quando a ligação volta após falha (para reconciliação de cache). */
  onReconnect?: (info: { attempts: number }) => void;
  onReconnectScheduled?: (attempt: number, delayMs: number) => void;
};

/**
 * SSE com `fetch` + stream (suporta `Authorization: Bearer`), reconexão com backoff+jitter.
 * Encerra quando `close()` for chamado (abort interno).
 */
export function subscribeAuthenticatedSse(
  options: SubscribeAuthenticatedSseOptions,
): () => void {
  const abortOuter = new AbortController();
  const { signal } = abortOuter;

  void run();

  return () => {
    abortOuter.abort();
  };

  async function run() {
    let failureStreak = 0;
    while (!signal.aborted) {
      options.onStateChange?.("connecting");
      try {
        const res = await hermesFetch({
          path: options.url,
          method: "GET",
          token: options.token,
          headers: {
            Accept: "text/event-stream",
          },
          signal,
        });

        if (!res.ok) {
          throw new Error(`SSE HTTP ${res.status}`);
        }
        if (!res.body) {
          throw new Error("Resposta SSE sem body.");
        }

        const prevFailures = failureStreak;
        failureStreak = 0;
        options.onStateChange?.("open");
        if (prevFailures > 0) {
          options.onReconnect?.({ attempts: prevFailures });
        }

        await readEventStream(res.body, signal, (ev) => {
          options.onEvent(ev);
        }, options.inactivityTimeoutMs ?? 45_000);

        if (signal.aborted) {
          break;
        }
        /* Stream terminou; reconecta sem emitir `closed` (evita flicker na UI). */
      } catch (e) {
        if (signal.aborted) {
          break;
        }
        const err = e instanceof Error ? e : new Error(String(e));
        options.onStateChange?.("error", err);
        failureStreak += 1;
        const delayMs = computeReconnectDelayMs(failureStreak);
        options.onReconnectScheduled?.(failureStreak, delayMs);
        try {
          await sleep(delayMs, signal);
        } catch {
          break;
        }
      }
    }
    options.onStateChange?.("closed");
  }
}

async function readEventStream(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
  onEvent: (ev: SseParsedEvent) => void,
  inactivityTimeoutMs: number,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let carry = "";

  try {
    while (!signal.aborted) {
      const { done, value } = await readChunkWithInactivityTimeout(
        reader,
        inactivityTimeoutMs,
      );
      if (done) {
        break;
      }
      carry += decoder.decode(value, { stream: true });
      const { blocks, rest } = extractSseBlocks(carry);
      carry = rest;

      for (const block of blocks) {
        const frame = parseSseBlock(block);
        if (!frame) {
          continue;
        }
        const rawJson = joinSseData(frame.dataLines);
        let data: unknown;
        try {
          data = JSON.parse(rawJson) as unknown;
        } catch {
          continue;
        }
        onEvent({
          event: frame.event,
          id: frame.id,
          data,
        });
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

async function readChunkWithInactivityTimeout(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  inactivityTimeoutMs: number,
): Promise<ReadableStreamReadResult<Uint8Array>> {
  if (inactivityTimeoutMs <= 0) {
    return reader.read();
  }
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      reader.read(),
      new Promise<ReadableStreamReadResult<Uint8Array>>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("SSE inactivity timeout."));
        }, inactivityTimeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}
