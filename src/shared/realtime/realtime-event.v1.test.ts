import { describe, expect, it } from "vitest";
import { isRealtimeEventV1 } from "./realtime-event.v1";

describe("isRealtimeEventV1", () => {
  it("aceita conversation-created", () => {
    expect(
      isRealtimeEventV1({
        schemaVersion: "realtime.event.v1",
        eventId: "1",
        eventName: "conversation-created",
        occurredAt: "2024-01-01T00:00:00.000Z",
        organizationId: "o1",
        agentId: "a1",
        conversationId: "c1",
      }),
    ).toBe(true);
  });

  it("aceita message-created com messageId e direction", () => {
    expect(
      isRealtimeEventV1({
        schemaVersion: "realtime.event.v1",
        eventId: "1",
        eventName: "message-created",
        occurredAt: "2024-01-01T00:00:00.000Z",
        organizationId: "o1",
        agentId: "a1",
        conversationId: "c1",
        messageId: "m1",
        direction: "inbound",
      }),
    ).toBe(true);
  });

  it("rejeita payload incompleto", () => {
    expect(isRealtimeEventV1({})).toBe(false);
  });
});
