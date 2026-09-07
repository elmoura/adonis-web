import { describe, expect, it, vi } from "vitest";
import { computeReconnectDelayMs, sleep } from "./reconnect";

describe("computeReconnectDelayMs", () => {
  it("aumenta com attempt e respeita teto", () => {
    const a1 = computeReconnectDelayMs(1, 100, 10_000);
    const a3 = computeReconnectDelayMs(3, 100, 10_000);
    expect(a3).toBeGreaterThanOrEqual(a1);
    expect(computeReconnectDelayMs(50, 100, 5000)).toBeLessThanOrEqual(5000);
  });
});

describe("sleep", () => {
  it("aborta com AbortSignal", async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(sleep(10_000, ac.signal)).rejects.toMatchObject({ name: "AbortError" });
  });

  it("resolve após tempo", async () => {
    vi.useFakeTimers();
    const ac = new AbortController();
    const p = sleep(100, ac.signal);
    await vi.advanceTimersByTimeAsync(100);
    await expect(p).resolves.toBeUndefined();
    vi.useRealTimers();
  });
});
