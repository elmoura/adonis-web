import { CaretDown, CaretRight, MagnifyingGlass, Plus, Trash } from "phosphor-react";
import { Button } from "../../../shared/components/atoms/Button/Button";
import { Input } from "../../../shared/components/atoms/Input/Input";
import type { Agent } from "../../../shared/api/agents-api";
import type { AgentConversation } from "../../../shared/api/agent-conversations-api";

type Props = {
  agents: Agent[];
  search: string;
  onSearchChange: (value: string) => void;
  onOpenCreate: () => void;
  expandedAgentId: string | null;
  onToggleAgent: (agentId: string) => void;
  selectedConversationId: string | null;
  onSelectConversation: (conversation: AgentConversation, agent: Agent) => void;
  conversationsByExpandedAgent: AgentConversation[];
  isConversationsLoading: boolean;
  conversationsError: string | null;
  onRequestDeleteAgent?: (agent: Agent) => void;
};

export function AgentsSidebarPanel({
  agents,
  search,
  onSearchChange,
  onOpenCreate,
  expandedAgentId,
  onToggleAgent,
  selectedConversationId,
  onSelectConversation,
  conversationsByExpandedAgent,
  isConversationsLoading,
  conversationsError,
  onRequestDeleteAgent,
}: Props) {
  return (
    <section className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface">
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-text-primary">Agentes</h2>
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={onOpenCreate}>
            Novo
          </Button>
        </div>
        <div className="mt-3">
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar agente"
            leadingIcon={<MagnifyingGlass size={15} />}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {agents.length === 0 ? (
          <p className="rounded-lg bg-surfaceAlt p-3 text-sm text-text-secondary">
            Nenhum agente encontrado.
          </p>
        ) : (
          <div className="space-y-2">
            {agents.map((agent) => {
              const isExpanded = expandedAgentId === agent._id;
              return (
                <div key={agent._id} className="rounded-lg border border-border bg-surfaceAlt">
                  <div className="flex w-full items-stretch gap-1">
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-3 py-2 text-left hover:bg-black/5"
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
                    {onRequestDeleteAgent ? (
                      <button
                        type="button"
                        className="shrink-0 rounded-md px-2 py-2 text-text-muted transition hover:bg-error/10 hover:text-error"
                        aria-label={`Excluir agente ${agent.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onRequestDeleteAgent(agent);
                        }}
                      >
                        <Trash size={16} weight="bold" />
                      </button>
                    ) : null}
                  </div>

                  {isExpanded ? (
                    <div className="border-t border-border bg-surface px-2 py-2">
                      {isConversationsLoading ? (
                        <p className="px-2 py-2 text-xs text-text-muted">Carregando conversas...</p>
                      ) : conversationsError ? (
                        <p className="px-2 py-2 text-xs text-error">{conversationsError}</p>
                      ) : conversationsByExpandedAgent.length === 0 ? (
                        <p className="px-2 py-2 text-xs text-text-muted">Sem conversas ativas.</p>
                      ) : (
                        <div className="space-y-1">
                          {conversationsByExpandedAgent.map((conversation) => {
                            const isSelected = selectedConversationId === conversation.id;
                            return (
                              <button
                                key={conversation.id}
                                type="button"
                                onClick={() => onSelectConversation(conversation, agent)}
                                className={`w-full rounded-md px-2 py-1.5 text-left text-xs transition ${
                                  isSelected
                                    ? "bg-surfaceAlt text-text-primary"
                                    : "text-text-secondary hover:bg-black/5 hover:text-text-primary"
                                }`}
                              >
                                <p className="font-semibold">{conversation.contactName}</p>
                                <p className="truncate">{conversation.contactPhone}</p>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
