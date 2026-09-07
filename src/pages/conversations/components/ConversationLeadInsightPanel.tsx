import type { AgentConversation } from "../../../shared/api/agent-conversations-api";
import type { Agent } from "../../../shared/api/agents-api";
import { conversationStatusLabel } from "../../../shared/lib/conversation-status";

type Props = {
  selectedConversation: AgentConversation | null;
  selectedAgent: Agent | null;
};

export function ConversationLeadInsightPanel({
  selectedConversation,
  selectedAgent,
}: Props) {
  if (!selectedConversation || !selectedAgent) {
    return (
      <aside
        className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface"
        aria-label="Detalhes do lead"
      >
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-sm text-text-secondary">
            Selecione uma conversa para ver o contacto e o registo mínimo de actividade.
          </p>
        </div>
      </aside>
    );
  }

  const statusLabel = conversationStatusLabel(selectedConversation.status);
  const updatedAt = new Date(selectedConversation.updatedAt).toLocaleString("pt-BR");

  return (
    <aside
      className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface"
      aria-label="Detalhes do lead"
    >
      <div className="border-b border-border p-4">
        <h2 className="text-base font-semibold text-text-primary">Lead</h2>
        <p className="mt-1 text-xs text-text-secondary">
          Dados do contacto e estado da conversa.
        </p>
      </div>

      <div className="space-y-4 overflow-y-auto p-4">
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              Nome
            </dt>
            <dd className="text-text-primary">{selectedConversation.contactName}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              Telefone
            </dt>
            <dd className="text-text-primary">{selectedConversation.contactPhone}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              Estado da conversa
            </dt>
            <dd className="text-text-primary">{statusLabel}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              Agente
            </dt>
            <dd className="text-text-primary">{selectedAgent.name}</dd>
          </div>
        </dl>

        <section aria-labelledby="conv-ai-heading">
          <h3
            id="conv-ai-heading"
            className="text-sm font-semibold text-text-primary"
          >
            Percepções da IA
          </h3>
          <div className="mt-2 rounded-lg border border-dashed border-border bg-surfaceAlt px-3 py-4 text-center">
            <p className="text-xs text-text-secondary">
              Ainda não há análise automática desta conversa. Quando existir API dedicada, o
              resumo aparecerá aqui.
            </p>
          </div>
        </section>

        <section aria-labelledby="conv-events-heading">
          <h3
            id="conv-events-heading"
            className="text-sm font-semibold text-text-primary"
          >
            Registo de eventos
          </h3>
          <p className="mt-1 text-[11px] text-text-muted">
            Eventos de negócio detalhados dependem da API (M1-26). Abaixo apenas dados já
            disponíveis na listagem.
          </p>
          <div className="mt-3 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[280px] text-left text-xs">
              <thead className="bg-surfaceAlt text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                <tr>
                  <th className="px-3 py-2">Data/hora</th>
                  <th className="px-3 py-2">Evento</th>
                  <th className="px-3 py-2">Detalhe</th>
                </tr>
              </thead>
              <tbody className="text-text-primary">
                <tr className="border-t border-border">
                  <td className="px-3 py-2 whitespace-nowrap">{updatedAt}</td>
                  <td className="px-3 py-2">Última actividade registada</td>
                  <td className="px-3 py-2">Estado: {statusLabel}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </aside>
  );
}
