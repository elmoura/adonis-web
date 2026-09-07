import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  listConversationMessages,
  listConversationsByAgent,
  type AgentConversation,
  sendConversationManualMessage,
  type SendConversationManualMessageOutput,
} from "../api/agent-conversations-api";
import type { ConversationStatusValue } from "../lib/conversation-status";
import type { Agent } from "../api/agents-api";
import { useOrganizationAuthContext } from "./useOrganization";

export const AGENT_CONVERSATIONS_QUERY_KEY = ["agent-conversations"] as const;
export const CONVERSATION_MESSAGES_QUERY_KEY = ["conversation-messages"] as const;

export function useAgentConversationsQuery(
  agent: Agent | null,
  enabled: boolean,
  status?: ConversationStatusValue,
) {
  const { token, orgId } = useOrganizationAuthContext();

  return useQuery<AgentConversation[]>({
    queryKey: [...AGENT_CONVERSATIONS_QUERY_KEY, orgId, agent?._id, status ?? "all"],
    queryFn: async () => {
      if (!agent || !token || !orgId) {
        return [];
      }
      return listConversationsByAgent(orgId, token, agent._id, 1, 100, status);
    },
    enabled: enabled && !!agent && !!token && !!orgId,
    staleTime: 60_000,
  });
}

const MESSAGE_PAGE_SIZE = 50;
export const CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE = MESSAGE_PAGE_SIZE;

export function useConversationMessagesInfiniteQuery(
  conversationId: string | null,
  agentId: string | null,
  enabled: boolean,
) {
  const { token, orgId, isAuthenticated } = useOrganizationAuthContext();

  return useInfiniteQuery({
    queryKey: [
      ...CONVERSATION_MESSAGES_QUERY_KEY,
      "infinite",
      orgId,
      conversationId,
      agentId,
      MESSAGE_PAGE_SIZE,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      if (!token || !orgId || !conversationId || !agentId) {
        throw new Error("Sessão ou conversa inválida.");
      }
      return listConversationMessages(
        orgId,
        token,
        conversationId,
        agentId,
        pageParam,
        MESSAGE_PAGE_SIZE,
      );
    },
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.pageSize;
      if (loaded >= lastPage.total) {
        return undefined;
      }
      return lastPage.page + 1;
    },
    enabled:
      enabled &&
      isAuthenticated &&
      !!conversationId &&
      !!agentId &&
      !!token &&
      !!orgId,
    staleTime: 15_000,
  });
}

export function useConversationMessagesQuery(
  conversationId: string | null,
  agentId: string | null,
  enabled: boolean,
) {
  const { token, orgId, isAuthenticated } = useOrganizationAuthContext();

  return useQuery({
    queryKey: [
      ...CONVERSATION_MESSAGES_QUERY_KEY,
      orgId,
      conversationId,
      agentId,
    ],
    queryFn: async () => {
      if (!token || !orgId || !conversationId || !agentId) {
        throw new Error("Sessão ou conversa inválida.");
      }
      return listConversationMessages(orgId, token, conversationId, agentId, 1, 100);
    },
    enabled:
      enabled &&
      isAuthenticated &&
      !!conversationId &&
      !!agentId &&
      !!token &&
      !!orgId,
    staleTime: 15_000,
  });
}

type SendConversationMessageVariables = {
  conversationId: string;
  text: string;
  idempotencyKey: string;
};

export function useSendConversationMessageMutation() {
  const queryClient = useQueryClient();
  const { token, orgId } = useOrganizationAuthContext();

  return useMutation<
    SendConversationManualMessageOutput,
    Error,
    SendConversationMessageVariables
  >({
    mutationFn: async ({ conversationId, text, idempotencyKey }) => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      return sendConversationManualMessage(orgId, token, conversationId, {
        text,
        idempotencyKey,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AGENT_CONVERSATIONS_QUERY_KEY });
      await queryClient.invalidateQueries({
        queryKey: CONVERSATION_MESSAGES_QUERY_KEY,
      });
    },
  });
}
