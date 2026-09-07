import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AgentConversation } from "../api/agent-conversations-api";
import type { Agent } from "../api/agents-api";
import { createMicrotaskBatcher } from "../realtime/batch-microtask";
import {
  refetchAgentConversationsCache,
  refetchConversationMessagesCache,
} from "../realtime/react-query-realtime";
import { isRealtimeEventV1 } from "../realtime/realtime-event.v1";
import { conversationMessagesStreamUrl, conversationsStreamUrl } from "../realtime/realtime-urls";
import type { SseConnectionState } from "../realtime/sse-fetch-client";
import { subscribeAuthenticatedSse } from "../realtime/sse-fetch-client";
import { useOrganizationAuthContext } from "./useOrganization";
import type { RealtimeEventV1 } from "../realtime/realtime-event.v1";

const SEEN_IDS_MAX = 400;

function rememberEventId(seen: Set<string>, id: string): boolean {
  if (seen.has(id)) {
    return false;
  }
  seen.add(id);
  if (seen.size > SEEN_IDS_MAX) {
    const it = seen.values();
    for (let i = 0; i < SEEN_IDS_MAX / 2; i++) {
      const v = it.next().value as string | undefined;
      if (v) {
        seen.delete(v);
      }
    }
  }
  return true;
}

export function shouldHandleConversationRealtimeEvent(input: {
  event: RealtimeEventV1;
  organizationId: string;
  agentId: string;
}): boolean {
  return (
    input.event.organizationId === input.organizationId &&
    input.event.agentId === input.agentId &&
    (input.event.eventName === "conversation-created" ||
      input.event.eventName === "message-created")
  );
}

export function shouldHandleConversationMessageRealtimeEvent(input: {
  event: RealtimeEventV1;
  organizationId: string;
  agentId: string;
  conversationId: string;
}): boolean {
  return (
    input.event.eventName === "message-created" &&
    input.event.organizationId === input.organizationId &&
    input.event.agentId === input.agentId &&
    input.event.conversationId === input.conversationId
  );
}

export type WorkspaceStreamStatus = SseConnectionState | "idle";

export function isMessageStreamEnabled(input: {
  token: string | null;
  organizationId: string | null;
  selectedConversation: AgentConversation | null;
  selectedAgent: Agent | null;
}): boolean {
  return Boolean(
    input.token &&
      input.organizationId &&
      input.selectedConversation &&
      input.selectedAgent &&
      input.selectedConversation.agentId === input.selectedAgent._id,
  );
}

export function useAgentsWorkspaceRealtime(input: {
  expandedAgentId: string | null;
  selectedConversation: AgentConversation | null;
  selectedAgent: Agent | null;
}) {
  const { token, orgId } = useOrganizationAuthContext();
  const queryClient = useQueryClient();
  const seenConversationEventIds = useRef(new Set<string>());
  const seenMessageEventIds = useRef(new Set<string>());

  const [conversationStreamStatus, setConversationStreamStatus] =
    useState<WorkspaceStreamStatus>("idle");
  const [messageStreamStatus, setMessageStreamStatus] = useState<WorkspaceStreamStatus>("idle");

  const messageStreamAllowed = isMessageStreamEnabled({
    token,
    organizationId: orgId,
    selectedConversation: input.selectedConversation,
    selectedAgent: input.selectedAgent,
  });

  useEffect(() => {
    seenConversationEventIds.current.clear();
    seenMessageEventIds.current.clear();
  }, [orgId, input.expandedAgentId, input.selectedConversation?.id]);

  useEffect(() => {
    if (!token || !orgId || !input.expandedAgentId) {
      queueMicrotask(() => {
        setConversationStreamStatus("idle");
      });
      return;
    }

    const agentId = input.expandedAgentId;
    const url = conversationsStreamUrl(orgId, agentId);

    const batcher = createMicrotaskBatcher<unknown>(() => {
      void refetchAgentConversationsCache(queryClient, {
        organizationId: orgId,
        token,
        agentId,
      });
    });

    const unsub = subscribeAuthenticatedSse({
      url,
      token,
      onStateChange: (s) => {
        if (s === "closed") {
          setConversationStreamStatus("idle");
        } else {
          setConversationStreamStatus(s);
        }
      },
      onEvent: (ev) => {
        if (ev.event !== "conversation-created" && ev.event !== "message-created") {
          return;
        }
        if (!isRealtimeEventV1(ev.data)) {
          return;
        }
        const data = ev.data;
        if (
          !shouldHandleConversationRealtimeEvent({
            event: data,
            organizationId: orgId,
            agentId,
          })
        ) {
          return;
        }
        if (!rememberEventId(seenConversationEventIds.current, data.eventId)) {
          return;
        }
        batcher.push(null);
      },
      onReconnect: () => {
        void refetchAgentConversationsCache(queryClient, {
          organizationId: orgId,
          token,
          agentId,
        });
      },
    });

    return () => {
      unsub();
      queueMicrotask(() => {
        setConversationStreamStatus("idle");
      });
    };
  }, [queryClient, token, orgId, input.expandedAgentId]);

  useEffect(() => {
    if (!messageStreamAllowed || !token || !orgId || !input.selectedConversation || !input.selectedAgent) {
      queueMicrotask(() => {
        setMessageStreamStatus("idle");
      });
      return;
    }

    const conversationId = input.selectedConversation.id;
    const agentId = input.selectedAgent._id;
    const url = conversationMessagesStreamUrl(orgId, conversationId, agentId);

    const batcher = createMicrotaskBatcher<unknown>(() => {
      void refetchAgentConversationsCache(queryClient, {
        organizationId: orgId,
        token,
        agentId,
      });
      void refetchConversationMessagesCache(queryClient, {
        organizationId: orgId,
        token,
        conversationId,
        agentId,
      });
    });

    const unsub = subscribeAuthenticatedSse({
      url,
      token,
      onStateChange: (s) => {
        if (s === "closed") {
          setMessageStreamStatus("idle");
        } else {
          setMessageStreamStatus(s);
        }
      },
      onEvent: (ev) => {
        if (ev.event !== "message-created") {
          return;
        }
        if (!isRealtimeEventV1(ev.data)) {
          return;
        }
        const data = ev.data;
        if (
          !shouldHandleConversationMessageRealtimeEvent({
            event: data,
            organizationId: orgId,
            agentId,
            conversationId,
          })
        ) {
          return;
        }
        if (!rememberEventId(seenMessageEventIds.current, data.eventId)) {
          return;
        }
        batcher.push(null);
      },
      onReconnect: () => {
        void refetchAgentConversationsCache(queryClient, {
          organizationId: orgId,
          token,
          agentId,
        });
        void refetchConversationMessagesCache(queryClient, {
          organizationId: orgId,
          token,
          conversationId,
          agentId,
        });
      },
    });

    return () => {
      unsub();
      queueMicrotask(() => {
        setMessageStreamStatus("idle");
      });
    };
  }, [
    queryClient,
    token,
    orgId,
    messageStreamAllowed,
    input.selectedConversation,
    input.selectedAgent,
  ]);

  const statusLabel = useMemo(() => {
    const conv = conversationStreamStatus;
    const msg = messageStreamAllowed ? messageStreamStatus : "idle";

    const active = [conv, messageStreamAllowed ? msg : "idle"];
    if (active.some((s) => s === "connecting")) {
      return { tone: "muted" as const, text: "Tempo real: a ligar…" };
    }
    if (active.some((s) => s === "error")) {
      return {
        tone: "warning" as const,
        text: "Tempo real: instável — a usar dados em cache",
      };
    }
    if (conv === "open" && (!messageStreamAllowed || msg === "open" || msg === "idle")) {
      return { tone: "ok" as const, text: "Tempo real activo" };
    }
    return { tone: "muted" as const, text: "Tempo real inactivo" };
  }, [conversationStreamStatus, messageStreamAllowed, messageStreamStatus]);

  return {
    conversationStreamStatus,
    messageStreamStatus,
    statusLabel,
    messageStreamAllowed,
  };
}
