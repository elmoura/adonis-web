import { Phone, ShieldCheck, Star } from "phosphor-react";
import type { AgentConversation } from "../../../shared/api/agent-conversations-api";

type Props = {
  selectedConversation: AgentConversation | null;
};

function statusLabel(status: AgentConversation["status"]): string {
  if (status === "open") return "Aberta";
  if (status === "waiting") return "Aguardando";
  return "Fechada";
}

export function ConversationDetailsPanel({ selectedConversation }: Props) {
  return (
    <section className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-surface">
      {selectedConversation ? (
        <div className="space-y-5 p-5">
          <div>
            <h2 className="text-base font-semibold text-text-primary">Detalhes da conversa</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Contexto do contato e indicadores do atendimento.
            </p>
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-surfaceAlt p-4">
            <p className="text-sm font-semibold text-text-primary">{selectedConversation.contactName}</p>
            <p className="inline-flex items-center gap-2 text-sm text-text-secondary">
              <Phone size={14} />
              {selectedConversation.contactPhone}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surfaceAlt p-4">
            <p className="text-xs uppercase tracking-wide text-text-muted">Status</p>
            <p className="mt-1 text-sm font-medium text-text-primary">
              {statusLabel(selectedConversation.status)}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surfaceAlt p-4">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wide text-text-muted">
              <Star size={14} />
              Avaliação
            </p>
            <p className="mt-1 text-sm font-medium text-text-primary">
              {selectedConversation.score != null ? `${selectedConversation.score}/10` : "Sem avaliação"}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surfaceAlt p-4">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wide text-text-muted">
              <ShieldCheck size={14} />
              Flags
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedConversation.flags.length > 0 ? (
                selectedConversation.flags.map((flag) => (
                  <span
                    key={flag}
                    className="rounded-md bg-black/5 px-2.5 py-1 text-xs font-medium text-text-primary"
                  >
                    {flag}
                  </span>
                ))
              ) : (
                <span className="text-sm text-text-muted">Sem flags</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <h2 className="text-base font-semibold text-text-primary">Sem conversa selecionada</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Selecione uma conversa para ver informações de contato, flags e metadados.
          </p>
        </div>
      )}
    </section>
  );
}
