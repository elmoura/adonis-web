import { describe, expect, it, vi } from "vitest";
import { createMicrotaskBatcher } from "./batch-microtask";

describe("createMicrotaskBatcher", () => {
  it("agrupa várias pushes num único flush", async () => {
    const flush = vi.fn();
    const batch = createMicrotaskBatcher<number>(flush);
    batch.push(1);
    batch.push(2);
    batch.push(3);
    expect(flush).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(flush).toHaveBeenCalledTimes(1);
    expect(flush.mock.calls[0][0]).toEqual([1, 2, 3]);
  });
});
