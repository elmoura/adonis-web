import { CaretDown, CaretRight } from "phosphor-react";
import { useMemo } from "react";
import type { AgentConversation } from "../../../shared/api/agent-conversations-api";
import type { Agent } from "../../../shared/api/agents-api";
import {
  CONVERSATION_STATUS_VALUES,
  conversationStatusLabel,
  type ConversationStatusValue,
} from "../../../shared/lib/conversation-status";

type Props = {
  agents: Agent[];
  agentsLoading: boolean;
  agentsError: string | null;
  expandedAgentId: string | null;
  onToggleAgent: (agentId: string) => void;
  conversations: AgentConversation[] | undefined;
  conversationsLoading: boolean;
  conversationsError: string | null;
  selectedConversationId: string | null;
  onSelectConversation: (conversation: AgentConversation, agent: Agent) => void;
};

function groupByStatus(
  items: AgentConversation[],
): Record<ConversationStatusValue, AgentConversation[]> {
  const grouped: Record<ConversationStatusValue, AgentConversation[]> = {
    open: [],
    waiting: [],
    closed: [],
  };
  for (const c of items) {
    grouped[c.status].push(c);
  }
  return grouped;
}

export function ConversationsOverviewSidebar({
  agents,
  agentsLoading,
  agentsError,
  expandedAgentId,
  onToggleAgent,
  conversations,
  conversationsLoading,
  conversationsError,
  selectedConversationId,
  onSelectConversation,
}: Props) {
  const grouped = useMemo(
    () => groupByStatus(conversations ?? []),
    [conversations],
  );

  return (
    <section
      className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface"
      aria-label="Conversas por agente"
    >
      <div className="border-b border-border p-4">
        <h2 className="text-base font-semibold text-text-primary">Conversas</h2>
        <p className="mt-1 text-xs text-text-secondary">
          Por agente e estado da conversa.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {agentsLoading ? (
          <p className="rounded-lg bg-surfaceAlt p-3 text-sm text-text-muted">
            Carregando agentes...
          </p>
        ) : null}
        {agentsError ? (
          <p className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error">
            {agentsError}
          </p>
        ) : null}

        {!agentsLoading && !agentsError && agents.length === 0 ? (
          <p className="rounded-lg bg-surfaceAlt p-3 text-sm text-text-secondary">
            Nenhum agente na organização.
          </p>
        ) : null}

        <div className="space-y-2">
          {agents.map((agent) => {
            const isExpanded = expandedAgentId === agent._id;
            return (
              <div key={agent._id} className="rounded-lg border border-border bg-surfaceAlt">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left hover:bg-black/5"
                  aria-expanded={isExpanded}
                  onClick={() => onToggleAgent(agent._id)}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {agent.name}
                    </p>
                    <p className="truncate text-xs text-text-muted">{agent.whatsappPhone}</p>
                  </div>
                  {isExpanded ? (
                    <CaretDown size={16} className="shrink-0 text-text-secondary" />
                  ) : (
                    <CaretRight size={16} className="shrink-0 text-text-secondary" />
                  )}
                </button>

                {isExpanded ? (
                  <div className="border-t border-border bg-surface px-2 py-2">
                    {conversationsLoading ? (
                      <p className="px-2 py-2 text-xs text-text-muted">
                        Carregando conversas...
                      </p>
                    ) : conversationsError ? (
                      <p className="px-2 py-2 text-xs text-error">{conversationsError}</p>
                    ) : (
                      <div className="space-y-4">
                        {CONVERSATION_STATUS_VALUES.map((status) => {
                          const list = grouped[status];
                          if (list.length === 0) {
                            return null;
                          }
                          return (
                            <div key={status}>
                              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                                {conversationStatusLabel(status)}
                              </p>
                              <div className="space-y-1">
                                {list.map((conversation) => {
                                  const isSelected =
                                    selectedConversationId === conversation.id;
                                  return (
                                    <button
                                      key={conversation.id}
                                      type="button"
                                      onClick={() =>
                                        onSelectConversation(conversation, agent)
                                      }
                                      className={`w-full rounded-md px-2 py-1.5 text-left text-xs transition ${
                                        isSelected
                                          ? "bg-surfaceAlt text-text-primary"
                                          : "text-text-secondary hover:bg-black/5 hover:text-text-primary"
                                      }`}
                                    >
                                      <p className="font-semibold">
                                        {conversation.contactName}
                                      </p>
                                      <p className="truncate">{conversation.contactPhone}</p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                        {(conversations?.length ?? 0) === 0 ? (
                          <p className="px-2 py-2 text-xs text-text-muted">
                            Sem conversas para este agente.
                          </p>
                        ) : null}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
