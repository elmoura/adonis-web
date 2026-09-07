import { describe, expect, it } from "vitest";
import { extractSseBlocks, joinSseData, parseSseBlock } from "./sse-parse";

describe("extractSseBlocks", () => {
  it("separa blocos completos e mantém resto", () => {
    const buf = "id: 1\nevent: x\ndata: {}\n\nid: 2";
    const { blocks, rest } = extractSseBlocks(buf);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toContain("id: 1");
    expect(rest).toBe("id: 2");
  });
});

describe("parseSseBlock", () => {
  it("parseia event, id e data JSON", () => {
    const block = [
      "id: evt-1",
      "event: conversation-created",
      'data: {"schemaVersion":"realtime.event.v1"}',
    ].join("\n");
    const frame = parseSseBlock(block);
    expect(frame).not.toBeNull();
    expect(frame?.id).toBe("evt-1");
    expect(frame?.event).toBe("conversation-created");
    expect(joinSseData(frame?.dataLines ?? [])).toBe(
      '{"schemaVersion":"realtime.event.v1"}',
    );
  });
});
