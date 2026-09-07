import { ChatCenteredDots } from "phosphor-react";
import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import {
  mergeConversationMessagesPages,
  type AgentConversation,
} from "../../../shared/api/agent-conversations-api";
import type { Agent } from "../../../shared/api/agents-api";
import { Button } from "../../../shared/components/atoms/Button/Button";
import { useConversationMessagesInfiniteQuery } from "../../../shared/hooks/useAgentConversations";

type Props = {
  selectedConversation: AgentConversation | null;
  selectedAgent: Agent | null;
};

export function ConversationsReadOnlyChatPanel({
  selectedConversation,
  selectedAgent,
}: Props) {
  const enabled = Boolean(selectedConversation && selectedAgent);
  const {
    data,
    isPending,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useConversationMessagesInfiniteQuery(
    selectedConversation?.id ?? null,
    selectedAgent?._id ?? null,
    enabled,
  );

  const messagePages = data?.pages;
  const messages = useMemo(() => {
    if (!messagePages?.length) {
      return [];
    }
    return mergeConversationMessagesPages(messagePages);
  }, [messagePages]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingScrollRestore = useRef<{ scrollHeight: number; scrollTop: number } | null>(
    null,
  );
  const initialScrollConversationId = useRef<string | null>(null);

  const conversationId = selectedConversation?.id ?? null;

  useLayoutEffect(() => {
    initialScrollConversationId.current = null;
  }, [conversationId]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || messages.length === 0 || !conversationId) {
      return;
    }
    if (initialScrollConversationId.current !== conversationId) {
      el.scrollTop = el.scrollHeight;
      initialScrollConversationId.current = conversationId;
    }
  }, [conversationId, messages.length]);

  useLayoutEffect(() => {
    if (isFetchingNextPage || !pendingScrollRestore.current || !scrollRef.current) {
      return;
    }
    const el = scrollRef.current;
    const prev = pendingScrollRestore.current;
    const newHeight = el.scrollHeight;
    el.scrollTop = newHeight - prev.scrollHeight + prev.scrollTop;
    pendingScrollRestore.current = null;
  }, [isFetchingNextPage, messages.length]);

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) {
      return;
    }
    if (el.scrollTop < 96) {
      pendingScrollRestore.current = {
        scrollHeight: el.scrollHeight,
        scrollTop: el.scrollTop,
      };
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const totalMessages = data?.pages[0]?.total ?? 0;

  return (
    <section
      className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface"
      aria-label="Histórico da conversa"
    >
      {selectedConversation && selectedAgent ? (
        <>
          <header className="border-b border-border px-5 py-4">
            <p className="text-sm text-text-muted">
              Agente:{" "}
              <span className="font-medium text-text-primary">{selectedAgent.name}</span>
            </p>
            <h2 className="mt-1 text-base font-semibold text-text-primary">
              Conversa com {selectedConversation.contactName}
            </h2>
            <p className="mt-1 text-xs text-text-muted">Apenas leitura — sem envio de mensagens.</p>
          </header>

          <div
            ref={scrollRef}
            onScroll={onScroll}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto"
          >
            {isError && error instanceof Error ? (
              <div className="border-b border-error/20 bg-error/5 px-5 py-3">
                <p className="text-sm text-error">{error.message}</p>
                <Button
                  className="mt-2"
                  size="sm"
                  variant="secondary"
                  type="button"
                  onClick={() => void refetch()}
                >
                  Tentar novamente
                </Button>
              </div>
            ) : null}

            <div className="space-y-2 px-5 py-2">
              {isFetchingNextPage ? (
                <p className="text-center text-xs text-text-muted">Carregando mensagens anteriores…</p>
              ) : null}
              {hasNextPage && !isFetchingNextPage ? (
                <p className="text-center text-[10px] text-text-muted">
                  Role para cima para carregar o histórico mais antigo.
                </p>
              ) : null}
            </div>

            <div className="flex-1 space-y-3 p-5 pt-0">
              {isPending ? (
                <p className="text-sm text-text-muted">Carregando mensagens...</p>
              ) : null}
              {!isPending && messages.length === 0 ? (
                <p className="text-sm text-text-muted">Nenhuma mensagem nesta conversa.</p>
              ) : null}
              {messages.map((message) => {
                const inbound = message.direction === "inbound";
                const body = message.body?.trim() ?? "";
                return (
                  <div
                    key={message.id}
                    className={`flex ${inbound ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${
                        inbound
                          ? "bg-surfaceAlt text-text-primary"
                          : "bg-[#111111] text-white"
                      }`}
                    >
                      <p className="whitespace-pre-wrap wrap-break-word">
                        {body.length > 0 ? body : "—"}
                      </p>
                      <p
                        className={`mt-1 text-[10px] ${
                          inbound ? "text-text-secondary" : "text-white/80"
                        }`}
                      >
                        {new Date(message.sentAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalMessages > 0 && messages.length < totalMessages ? (
              <p className="border-t border-border px-5 py-2 text-center text-[10px] text-text-muted">
                A mostrar {messages.length} de {totalMessages} mensagens.
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <div className="mb-4 rounded-lg bg-surfaceAlt p-4 text-text-primary">
            <ChatCenteredDots size={28} />
          </div>
          <h2 className="text-lg font-semibold text-text-primary">Selecione uma conversa</h2>
          <p className="mt-2 max-w-sm text-sm text-text-secondary">
            Expanda um agente na coluna esquerda e escolha uma conversa para ver o histórico.
          </p>
        </div>
      )}
    </section>
  );
}
