/** Contrato alinhado a `hermes-api/src/shared/contracts/realtime-event.v1.ts`. */

export type RealtimeEventNameV1 = "conversation-created" | "message-created";

export type MessageDirectionV1 = "inbound" | "outbound";

type RealtimeEventBaseV1 = {
  schemaVersion: "realtime.event.v1";
  eventId: string;
  eventName: RealtimeEventNameV1;
  occurredAt: string;
  organizationId: string;
  agentId: string;
  conversationId: string;
};

export type ConversationCreatedEventV1 = RealtimeEventBaseV1 & {
  eventName: "conversation-created";
};

export type MessageCreatedEventV1 = RealtimeEventBaseV1 & {
  eventName: "message-created";
  messageId: string;
  direction: MessageDirectionV1;
};

export type RealtimeEventV1 = ConversationCreatedEventV1 | MessageCreatedEventV1;

export function isRealtimeEventV1(value: unknown): value is RealtimeEventV1 {
  if (!value || typeof value !== "object") {
    return false;
  }
  const v = value as Record<string, unknown>;
  if (
    v.schemaVersion !== "realtime.event.v1" ||
    typeof v.eventId !== "string" ||
    typeof v.eventName !== "string" ||
    typeof v.occurredAt !== "string" ||
    typeof v.organizationId !== "string" ||
    typeof v.agentId !== "string" ||
    typeof v.conversationId !== "string"
  ) {
    return false;
  }
  if (v.eventName === "conversation-created") {
    return true;
  }
  if (v.eventName === "message-created") {
    return typeof v.messageId === "string" && typeof v.direction === "string";
  }
  return false;
}
