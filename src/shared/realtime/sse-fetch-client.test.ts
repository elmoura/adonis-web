import { afterEach, describe, expect, it, vi } from "vitest";
import { subscribeAuthenticatedSse } from "./sse-fetch-client";

const hermesFetchMock = vi.fn();

vi.mock("../api/hermes-client", () => ({
  hermesFetch: (...args: unknown[]) => hermesFetchMock(...args),
}));

describe("sse-fetch-client watchdog", () => {
  afterEach(() => {
    hermesFetchMock.mockReset();
    vi.useRealTimers();
  });

  it("força erro/reconnect quando stream fica silencioso", async () => {
    vi.useFakeTimers();

    const stream = new ReadableStream<Uint8Array>({
      start() {
        /* sem chunks */
      },
    });
    hermesFetchMock.mockResolvedValue(
      new Response(stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      }),
    );

    const states: string[] = [];
    const unsubscribe = subscribeAuthenticatedSse({
      url: "/organizations/o/conversations/stream?agentId=a",
      token: "jwt",
      inactivityTimeoutMs: 25,
      onEvent: () => {
        /* noop */
      },
      onStateChange: (state) => {
        states.push(state);
      },
    });

    await vi.advanceTimersByTimeAsync(30);
    await Promise.resolve();

    expect(states).toContain("error");
    unsubscribe();
  });
});
