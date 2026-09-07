import { PaperPlaneRight, ChatCenteredDots } from "phosphor-react";
import { useMemo, useState } from "react";
import type { AgentConversation } from "../../../shared/api/agent-conversations-api";
import type { Agent } from "../../../shared/api/agents-api";
import { Button } from "../../../shared/components/atoms/Button/Button";
import {
  useConversationMessagesQuery,
  useSendConversationMessageMutation,
} from "../../../shared/hooks/useAgentConversations";

type Props = {
  selectedConversation: AgentConversation | null;
  selectedAgent: Agent | null;
};

export function ConversationChatPanel({
  selectedConversation,
  selectedAgent,
}: Props) {
  const sendMessageMutation = useSendConversationMessageMutation();
  const {
    data: messagesPage,
    isPending: isMessagesPending,
    error: messagesError,
    refetch: refetchMessages,
  } = useConversationMessagesQuery(
    selectedConversation?.id ?? null,
    selectedAgent?._id ?? null,
    Boolean(selectedConversation && selectedAgent),
  );

  const [draft, setDraft] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [optimisticMessages, setOptimisticMessages] = useState<
    AgentConversation["messages"]
  >([]);

  const messages = useMemo(() => {
    const fromApi = messagesPage?.items ?? [];
    const chronological = [...fromApi].reverse();
    return [...chronological, ...optimisticMessages];
  }, [messagesPage?.items, optimisticMessages]);

  const canSend =
    Boolean(selectedConversation) &&
    draft.trim().length > 0 &&
    !sendMessageMutation.isPending;

  async function handleSubmit() {
    if (!selectedConversation) {
      return;
    }

    const text = draft.trim();
    if (!text) {
      return;
    }

    setInlineError(null);
    const localId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `local-${Date.now()}`;
    const nowIso = new Date().toISOString();

    setOptimisticMessages((prev) => [
      ...prev,
      {
        id: localId,
        direction: "outbound",
        body: text,
        sentAt: nowIso,
      },
    ]);
    setDraft("");

    try {
      await sendMessageMutation.mutateAsync({
        conversationId: selectedConversation.id,
        text,
        idempotencyKey:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      });
      setOptimisticMessages([]);
    } catch (err) {
      setOptimisticMessages((prev) => prev.filter((m) => m.id !== localId));
      setDraft(text);
      setInlineError(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar a mensagem.",
      );
    }
  }

  return (
    <section className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface">
      {selectedConversation ? (
        <>
          <header className="border-b border-border px-5 py-4">
            <p className="text-sm text-text-muted">
              Agente:{" "}
              <span className="font-medium text-text-primary">
                {selectedAgent?.name ?? "-"}
              </span>
            </p>
            <h2 className="mt-1 text-base font-semibold text-text-primary">
              Conversa com {selectedConversation.contactName}
            </h2>
          </header>
          <div className="flex min-h-0 flex-1 flex-col">
            {messagesError instanceof Error ? (
              <div className="border-b border-error/20 bg-error/5 px-5 py-3">
                <p className="text-sm text-error">{messagesError.message}</p>
                <Button
                  className="mt-2"
                  size="sm"
                  variant="secondary"
                  type="button"
                  onClick={() => void refetchMessages()}
                >
                  Tentar novamente
                </Button>
              </div>
            ) : null}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {isMessagesPending ? (
                <p className="text-sm text-text-muted">
                  Carregando mensagens...
                </p>
              ) : null}
              {!isMessagesPending && messages.length === 0 ? (
                <p className="text-sm text-text-muted">
                  Nenhuma mensagem nesta conversa ainda.
                </p>
              ) : null}
              {messages.map((message) => {
                const inbound = message.direction === "inbound";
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
                        {message.body}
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
            {messagesPage && messagesPage.total > messagesPage.pageSize ? (
              <p className="border-t border-border px-5 py-2 text-xs text-text-muted">
                Mostrando as {messagesPage.items.length} mensagens mais recentes
                de {messagesPage.total}. Paginação completa em breve.
              </p>
            ) : null}
          </div>
          <footer className="border-t border-border p-4">
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                void handleSubmit();
              }}
            >
              <textarea
                className="min-h-24 w-full rounded-md border border-border bg-surfaceAlt px-4 py-3 text-sm text-text-primary transition placeholder:text-text-muted focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/20"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    if (canSend) {
                      void handleSubmit();
                    }
                  }
                }}
                placeholder="Digite uma mensagem para o cliente..."
                disabled={sendMessageMutation.isPending}
              />
              {inlineError ? (
                <p className="text-sm text-error" role="alert">
                  {inlineError}
                </p>
              ) : null}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={!canSend}
                  loading={sendMessageMutation.isPending}
                  loadingText="Enviando..."
                >
                  <span className="inline-flex items-center gap-2">
                    <PaperPlaneRight size={16} />
                    Enviar mensagem
                  </span>
                </Button>
              </div>
            </form>
          </footer>
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <div className="mb-4 rounded-2xl bg-primary-light/35 p-4 text-primary">
            <ChatCenteredDots size={28} />
          </div>
          <h2 className="text-lg font-semibold text-text-primary">
            Selecione uma conversa
          </h2>
          <p className="mt-2 max-w-sm text-sm text-text-secondary">
            Expanda um agente na coluna esquerda e escolha uma conversa para
            visualizar o histórico completo aqui.
          </p>
        </div>
      )}
    </section>
  );
}
