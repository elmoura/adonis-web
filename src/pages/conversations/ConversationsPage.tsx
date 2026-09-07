import { useState } from "react";
import { Button } from "../../shared/components/atoms/Button/Button";
import { useAgentsQuery } from "../../shared/hooks/useAgents";
import { useAgentConversationsQuery } from "../../shared/hooks/useAgentConversations";
import type { Agent } from "../../shared/api/agents-api";
import type { AgentConversation } from "../../shared/api/agent-conversations-api";
import { ConversationLeadInsightPanel } from "./components/ConversationLeadInsightPanel";
import { ConversationsOverviewSidebar } from "./components/ConversationsOverviewSidebar";
import { ConversationsReadOnlyChatPanel } from "./components/ConversationsReadOnlyChatPanel";
import { useAgentsWorkspaceRealtime } from "../../shared/hooks/useAgentsWorkspaceRealtime";
import { AgentsRealtimeStatus } from "../agents/components/AgentsRealtimeStatus";

export function ConversationsPage() {
  const { data, isPending, error, refetch } = useAgentsQuery(1, 100);
  const agents = data?.items ?? [];

  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedConversation, setSelectedConversation] =
    useState<AgentConversation | null>(null);

  const expandedAgent = agents.find((a) => a._id === expandedAgentId) ?? null;
  const {
    data: expandedAgentConversations = [],
    isPending: isConversationsPending,
    error: conversationsError,
  } = useAgentConversationsQuery(expandedAgent, Boolean(expandedAgentId));

  const { statusLabel } = useAgentsWorkspaceRealtime({
    expandedAgentId,
    selectedConversation,
    selectedAgent,
  });

  return (
    <div className="mx-auto flex h-[calc(100vh-4.5rem)] w-full max-w-[1440px] flex-col gap-3 overflow-hidden pb-3 sm:gap-4">
      <header className="rounded-lg border border-border bg-surface px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">
              Visão geral de conversas
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Acompanhe conversas por agente e estado — leitura do histórico sem envio
              de mensagens (use o workspace de agentes para responder).
            </p>
          </div>
          <AgentsRealtimeStatus label={statusLabel.text} tone={statusLabel.tone} />
        </div>
      </header>

      {error ? (
        <div className="rounded-xl border border-error/30 bg-error/5 p-3">
          <p className="text-sm text-error">
            {error instanceof Error ? error.message : "Falha ao carregar agentes."}
          </p>
          <Button
            className="mt-3"
            size="sm"
            variant="secondary"
            type="button"
            onClick={() => void refetch()}
          >
            Recarregar
          </Button>
        </div>
      ) : null}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[300px_1fr_300px] lg:gap-4 xl:grid-cols-[320px_1fr_320px]">
        <ConversationsOverviewSidebar
          agents={agents}
          agentsLoading={isPending}
          agentsError={
            error instanceof Error ? error.message : error ? "Falha ao carregar agentes." : null
          }
          expandedAgentId={expandedAgentId}
          onToggleAgent={(agentId) => {
            setExpandedAgentId((prev) => (prev === agentId ? null : agentId));
          }}
          conversations={expandedAgentConversations}
          conversationsLoading={isConversationsPending}
          conversationsError={
            conversationsError instanceof Error
              ? conversationsError.message
              : conversationsError
                ? "Falha ao carregar conversas."
                : null
          }
          selectedConversationId={selectedConversation?.id ?? null}
          onSelectConversation={(conversation, agent) => {
            setSelectedConversation(conversation);
            setSelectedAgent(agent);
          }}
        />
        <ConversationsReadOnlyChatPanel
          selectedConversation={selectedConversation}
          selectedAgent={selectedAgent}
        />
        <ConversationLeadInsightPanel
          selectedConversation={selectedConversation}
          selectedAgent={selectedAgent}
        />
      </div>
    </div>
  );
}
