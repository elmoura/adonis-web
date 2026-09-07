import type { QueryClient } from "@tanstack/react-query";
import type { InfiniteData } from "@tanstack/react-query";
import {
  type ConversationMessage,
  type ListConversationMessagesResult,
  listConversationMessages,
  listConversationsByAgent,
} from "../api/agent-conversations-api";
import {
  AGENT_CONVERSATIONS_QUERY_KEY,
  CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
  CONVERSATION_MESSAGES_QUERY_KEY,
} from "../hooks/useAgentConversations";

const LIST_PAGE_SIZE = 100;

/** Refetch pontual da lista de conversas do agente (sem invalidação global). */
export async function refetchAgentConversationsCache(
  queryClient: QueryClient,
  input: { organizationId: string; token: string; agentId: string },
): Promise<void> {
  await queryClient.fetchQuery({
    queryKey: [
      ...AGENT_CONVERSATIONS_QUERY_KEY,
      input.organizationId,
      input.agentId,
      "all",
    ],
    queryFn: async () =>
      listConversationsByAgent(
        input.organizationId,
        input.token,
        input.agentId,
        1,
        LIST_PAGE_SIZE,
      ),
  });
}

/** Refetch da primeira página de mensagens (painel de chat). */
export async function refetchConversationMessagesCache(
  queryClient: QueryClient,
  input: {
    organizationId: string;
    token: string;
    conversationId: string;
    agentId: string;
  },
): Promise<void> {
  await queryClient.fetchQuery({
    queryKey: [
      ...CONVERSATION_MESSAGES_QUERY_KEY,
      input.organizationId,
      input.conversationId,
      input.agentId,
    ],
    queryFn: async () =>
      listConversationMessages(
        input.organizationId,
        input.token,
        input.conversationId,
        input.agentId,
        1,
        LIST_PAGE_SIZE,
      ),
  });

  await reconcileConversationMessagesInfiniteCache(queryClient, input);
}

function mergeMessagesDesc(items: ConversationMessage[]): ConversationMessage[] {
  const map = new Map<string, ConversationMessage>();
  for (const item of items) {
    map.set(item.id, item);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime(),
  );
}

function normalizeInfinitePages(
  allItemsDesc: ConversationMessage[],
  total: number,
  pageSize: number,
  pageCount: number,
): ListConversationMessagesResult[] {
  const safePageCount = Math.max(1, pageCount);
  const pages: ListConversationMessagesResult[] = [];
  for (let i = 0; i < safePageCount; i++) {
    const start = i * pageSize;
    const end = start + pageSize;
    const chunk = allItemsDesc.slice(start, end);
    if (chunk.length === 0 && i > 0) {
      break;
    }
    pages.push({
      items: chunk,
      page: i + 1,
      pageSize,
      total,
    });
  }
  return pages;
}

async function reconcileConversationMessagesInfiniteCache(
  queryClient: QueryClient,
  input: {
    organizationId: string;
    token: string;
    conversationId: string;
    agentId: string;
  },
): Promise<void> {
  const key = [
    ...CONVERSATION_MESSAGES_QUERY_KEY,
    "infinite",
    input.organizationId,
    input.conversationId,
    input.agentId,
    CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
  ] as const;
  const firstPage = await listConversationMessages(
    input.organizationId,
    input.token,
    input.conversationId,
    input.agentId,
    1,
    CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
  );

  queryClient.setQueryData<
    InfiniteData<ListConversationMessagesResult, number> | undefined
  >(key, (current) => {
    if (!current) {
      return {
        pages: [firstPage],
        pageParams: [1],
      };
    }

    const existingItems = current.pages.flatMap((page) => page.items);
    const mergedItems = mergeMessagesDesc([...firstPage.items, ...existingItems]);
    const nextPages = normalizeInfinitePages(
      mergedItems,
      firstPage.total,
      CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
      current.pages.length,
    );
    const nextPageParams = nextPages.map((page) => {
      return current.pageParams[page.page - 1] ?? page.page;
    });

    return {
      pages: nextPages,
      pageParams: nextPageParams,
    };
  });
}
