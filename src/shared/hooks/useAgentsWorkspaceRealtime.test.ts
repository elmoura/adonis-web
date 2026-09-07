import { describe, expect, it } from "vitest";
import {
  isMessageStreamEnabled,
  shouldHandleConversationMessageRealtimeEvent,
  shouldHandleConversationRealtimeEvent,
} from "./useAgentsWorkspaceRealtime";

const base = {
  schemaVersion: "realtime.event.v1" as const,
  eventId: "e1",
  occurredAt: new Date().toISOString(),
  organizationId: "org-1",
  agentId: "agent-1",
  conversationId: "conv-1",
};

describe("useAgentsWorkspaceRealtime routing helpers", () => {
  it("aceita conversation-created para refetch de sidebar", () => {
    const event = {
      ...base,
      eventName: "conversation-created" as const,
    };
    expect(
      shouldHandleConversationRealtimeEvent({
        event,
        organizationId: "org-1",
        agentId: "agent-1",
      }),
    ).toBe(true);
  });

  it("aceita message-created para refetch de sidebar", () => {
    const event = {
      ...base,
      eventName: "message-created" as const,
      messageId: "m1",
      direction: "inbound" as const,
    };
    expect(
      shouldHandleConversationRealtimeEvent({
        event,
        organizationId: "org-1",
        agentId: "agent-1",
      }),
    ).toBe(true);
  });

  it("aceita message-created inbound/outbound no painel central da conversa", () => {
    const inbound = {
      ...base,
      eventName: "message-created" as const,
      messageId: "m-in",
      direction: "inbound" as const,
    };
    const outboundManual = {
      ...base,
      eventId: "e2",
      eventName: "message-created" as const,
      messageId: "m-out-manual",
      direction: "outbound" as const,
    };
    const outboundAi = {
      ...base,
      eventId: "e3",
      eventName: "message-created" as const,
      messageId: "m-out-ai",
      direction: "outbound" as const,
    };

    expect(
      shouldHandleConversationMessageRealtimeEvent({
        event: inbound,
        organizationId: "org-1",
        agentId: "agent-1",
        conversationId: "conv-1",
      }),
    ).toBe(true);
    expect(
      shouldHandleConversationMessageRealtimeEvent({
        event: outboundManual,
        organizationId: "org-1",
        agentId: "agent-1",
        conversationId: "conv-1",
      }),
    ).toBe(true);
    expect(
      shouldHandleConversationMessageRealtimeEvent({
        event: outboundAi,
        organizationId: "org-1",
        agentId: "agent-1",
        conversationId: "conv-1",
      }),
    ).toBe(true);
  });

  it("rejeita evento de outro escopo (org/agent/conversation)", () => {
    const event = {
      ...base,
      eventName: "message-created" as const,
      messageId: "m1",
      direction: "inbound" as const,
      organizationId: "org-2",
    };
    expect(
      shouldHandleConversationRealtimeEvent({
        event,
        organizationId: "org-1",
        agentId: "agent-1",
      }),
    ).toBe(false);
    expect(
      shouldHandleConversationMessageRealtimeEvent({
        event,
        organizationId: "org-1",
        agentId: "agent-1",
        conversationId: "conv-1",
      }),
    ).toBe(false);
  });

  it("mantém stream de mensagens ativo sem depender da sidebar expandida", () => {
    expect(
      isMessageStreamEnabled({
        token: "jwt",
        organizationId: "org-1",
        selectedAgent: {
          _id: "agent-1",
          organizationId: "org-1",
          name: "Agente",
          description: "",
          whatsappPhone: "",
          metaPhoneNumberId: null,
          prompt: "",
          createdAt: "",
          updatedAt: "",
        },
        selectedConversation: {
          id: "conv-1",
          agentId: "agent-1",
          contactName: "",
          contactPhone: "",
          status: "open",
          score: null,
          flags: [],
          messages: [],
          updatedAt: "",
        },
      }),
    ).toBe(true);
  });
});
