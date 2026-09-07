import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
  CONVERSATION_MESSAGES_QUERY_KEY,
} from "../hooks/useAgentConversations";
import { refetchConversationMessagesCache } from "./react-query-realtime";

const listConversationMessagesMock = vi.fn();

vi.mock("../api/agent-conversations-api", () => ({
  listConversationMessages: (...args: unknown[]) =>
    listConversationMessagesMock(...args),
  listConversationsByAgent: vi.fn(),
}));

describe("react-query-realtime", () => {
  beforeEach(() => {
    listConversationMessagesMock.mockReset();
  });

  it("reconcilia cache simples + infinito sem duplicar mensagens", async () => {
    const queryClient = new QueryClient();
    const orgId = "org-1";
    const conversationId = "conv-1";
    const agentId = "agent-1";
    const token = "jwt";

    const infiniteKey = [
      ...CONVERSATION_MESSAGES_QUERY_KEY,
      "infinite",
      orgId,
      conversationId,
      agentId,
      CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
    ] as const;
    queryClient.setQueryData(infiniteKey, {
      pages: [
        {
          items: [
            { id: "m-2", direction: "outbound", body: "oi", sentAt: "2026-01-02T10:00:00.000Z" },
            { id: "m-1", direction: "inbound", body: "ola", sentAt: "2026-01-02T09:00:00.000Z" },
          ],
          page: 1,
          pageSize: CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
          total: 3,
        },
        {
          items: [
            { id: "m-1", direction: "inbound", body: "ola", sentAt: "2026-01-02T09:00:00.000Z" },
          ],
          page: 2,
          pageSize: CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
          total: 3,
        },
      ],
      pageParams: [1, 2],
    });

    listConversationMessagesMock.mockImplementation(
      (_o: string, _t: string, _c: string, _a: string, page: number, pageSize: number) => {
        if (page === 1 && pageSize === 100) {
          return Promise.resolve({
            items: [
              { id: "m-3", direction: "inbound", body: "novo", sentAt: "2026-01-02T11:00:00.000Z" },
              { id: "m-2", direction: "outbound", body: "oi", sentAt: "2026-01-02T10:00:00.000Z" },
            ],
            page: 1,
            pageSize: 100,
            total: 3,
          });
        }
        return Promise.resolve({
          items: [
            { id: "m-3", direction: "inbound", body: "novo", sentAt: "2026-01-02T11:00:00.000Z" },
            { id: "m-2", direction: "outbound", body: "oi", sentAt: "2026-01-02T10:00:00.000Z" },
            { id: "m-1", direction: "inbound", body: "ola", sentAt: "2026-01-02T09:00:00.000Z" },
          ],
          page: 1,
          pageSize: CONVERSATION_MESSAGES_INFINITE_PAGE_SIZE,
          total: 3,
        });
      },
    );

    await refetchConversationMessagesCache(queryClient, {
      organizationId: orgId,
      token,
      conversationId,
      agentId,
    });

    const simpleData = queryClient.getQueryData([
      ...CONVERSATION_MESSAGES_QUERY_KEY,
      orgId,
      conversationId,
      agentId,
    ]) as { items: Array<{ id: string }> };
    expect(simpleData.items.map((item) => item.id)).toEqual(["m-3", "m-2"]);

    const infiniteData = queryClient.getQueryData(infiniteKey) as {
      pages: Array<{ items: Array<{ id: string }> }>;
    };
    expect(infiniteData.pages[0].items.map((item) => item.id)).toEqual([
      "m-3",
      "m-2",
      "m-1",
    ]);
    const allIds = infiniteData.pages.flatMap((page) => page.items.map((item) => item.id));
    expect(new Set(allIds).size).toBe(allIds.length);
  });
});
