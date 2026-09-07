import { useMemo, useState } from "react";
import { Button } from "../../shared/components/atoms/Button/Button";
import { Drawer } from "../../shared/components/organisms/Drawer/Drawer";
import {
  useAgentsQuery,
  useCreateAgentMutation,
  useDeleteAgentMutation,
  useUploadAgentCatalogCsvMutation,
} from "../../shared/hooks/useAgents";
import { TypeToConfirmDialog } from "../../shared/components/molecules/TypeToConfirmDialog/TypeToConfirmDialog";
import { useOrganizationDetailQuery } from "../../shared/hooks/useOrganization";
import { useAgentConversationsQuery } from "../../shared/hooks/useAgentConversations";
import type { Agent } from "../../shared/api/agents-api";
import type { AgentConversation } from "../../shared/api/agent-conversations-api";
import { AgentsSidebarPanel } from "./components/AgentsSidebarPanel";
import { ConversationChatPanel } from "./components/ConversationChatPanel";
import { ConversationDetailsPanel } from "./components/ConversationDetailsPanel";
import { useCreateAgentForm } from "./hooks/useCreateAgentForm";
import { useAgentsWorkspaceRealtime } from "../../shared/hooks/useAgentsWorkspaceRealtime";
import { AgentsRealtimeStatus } from "./components/AgentsRealtimeStatus";
import { AgentCreationWizard } from "./components/wizard/AgentCreationWizard";
import { buildCreateAgentPayload } from "./lib/agent-create-payload";

export function AgentsPage() {
  const [search, setSearch] = useState("");
  const { data, isPending, error, refetch } = useAgentsQuery(
    1,
    100,
    search.trim() || undefined,
  );
  const createMutation = useCreateAgentMutation();
  const uploadCatalogMutation = useUploadAgentCatalogCsvMutation();
  const deleteMutation = useDeleteAgentMutation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [agentPendingDelete, setAgentPendingDelete] = useState<Agent | null>(
    null,
  );
  const [deleteDialogError, setDeleteDialogError] = useState<string | null>(
    null,
  );
  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedConversation, setSelectedConversation] =
    useState<AgentConversation | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const createAgentForm = useCreateAgentForm();
  const {
    data: organizationDetail,
    isPending: isOrganizationPending,
    error: organizationError,
  } = useOrganizationDetailQuery();

  const filteredItems = data?.items ?? [];
  const organizationPhones = useMemo(
    () => organizationDetail?.whatsappNumbers ?? [],
    [organizationDetail?.whatsappNumbers],
  );
  const phoneOptions = useMemo(
    () =>
      organizationPhones.map((phone) => ({
        value: phone.metaPhoneNumberId,
        label: `${phone.displayPhoneNumber}${
          phone.verifiedName ? ` (${phone.verifiedName})` : ""
        }`,
      })),
    [organizationPhones],
  );

  const expandedAgent =
    filteredItems.find((item) => item._id === expandedAgentId) ?? null;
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
              Workspace de agentes
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Navegue por agentes, conversas e contexto do contato em uma única
              tela.
            </p>
          </div>
          <AgentsRealtimeStatus label={statusLabel.text} tone={statusLabel.tone} />
        </div>
      </header>

      {error ? (
        <div className="rounded-xl border border-error/30 bg-error/5 p-3">
          <p className="text-sm text-error">
            {error instanceof Error
              ? error.message
              : "Falha ao carregar agentes."}
          </p>
          <Button
            className="mt-3"
            size="sm"
            variant="secondary"
            onClick={() => void refetch()}
          >
            Recarregar
          </Button>
        </div>
      ) : null}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[300px_1fr_300px] lg:gap-4 xl:grid-cols-[320px_1fr_320px]">
        <AgentsSidebarPanel
          agents={filteredItems}
          search={search}
          onSearchChange={setSearch}
          onOpenCreate={() => setDrawerOpen(true)}
          expandedAgentId={expandedAgentId}
          onToggleAgent={(agentId) => {
            setExpandedAgentId((prev) => (prev === agentId ? null : agentId));
          }}
          selectedConversationId={selectedConversation?.id ?? null}
          onSelectConversation={(conversation, agent) => {
            setSelectedConversation(conversation);
            setSelectedAgent(agent);
          }}
          conversationsByExpandedAgent={expandedAgentConversations}
          isConversationsLoading={isConversationsPending}
          conversationsError={
            conversationsError instanceof Error
              ? conversationsError.message
              : null
          }
          onRequestDeleteAgent={(agent) => {
            setDeleteDialogError(null);
            setAgentPendingDelete(agent);
          }}
        />

        <ConversationChatPanel
          key={selectedConversation?.id ?? "no-conversation-selected"}
          selectedConversation={selectedConversation}
          selectedAgent={selectedAgent}
        />

        <ConversationDetailsPanel selectedConversation={selectedConversation} />
      </div>

      {isPending ? (
        <p className="text-sm text-text-muted">Carregando agentes...</p>
      ) : null}

      <TypeToConfirmDialog
        open={agentPendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setAgentPendingDelete(null);
            setDeleteDialogError(null);
          }
        }}
        title="Excluir agente"
        exactMatch={agentPendingDelete?.name ?? ""}
        description={
          agentPendingDelete ? (
            <>
              Esta ação não pode ser desfeita. O agente{" "}
              <span className="font-semibold text-text-primary">
                {agentPendingDelete.name}
              </span>{" "}
              será removido permanentemente.
            </>
          ) : null
        }
        confirmLabel="Excluir agente"
        isPending={deleteMutation.isPending}
        errorText={deleteDialogError}
        onConfirm={async () => {
          if (!agentPendingDelete) {
            return;
          }
          setDeleteDialogError(null);
          try {
            await deleteMutation.mutateAsync(agentPendingDelete._id);
            if (expandedAgentId === agentPendingDelete._id) {
              setExpandedAgentId(null);
            }
            if (selectedAgent?._id === agentPendingDelete._id) {
              setSelectedAgent(null);
              setSelectedConversation(null);
            }
            setAgentPendingDelete(null);
          } catch (err) {
            setDeleteDialogError(
              err instanceof Error ? err.message : "Falha ao excluir o agente.",
            );
          }
        }}
      />

      <Drawer
        open={drawerOpen}
        onClose={() => {
          if (!createMutation.isPending && !uploadCatalogMutation.isPending) {
            setDrawerOpen(false);
            setFormError(null);
            createAgentForm.reset();
          }
        }}
        title="Criar agente"
      >
        <AgentCreationWizard
          form={createAgentForm}
          phoneOptions={phoneOptions}
          isPhoneLoading={isOrganizationPending}
          isSubmitting={createMutation.isPending || uploadCatalogMutation.isPending}
          formError={
            formError ??
            (organizationError instanceof Error ? organizationError.message : null)
          }
          onSubmit={async (values) => {
            setFormError(null);
            try {
              const { payload, catalogFile } = buildCreateAgentPayload({
                values,
                organizationPhones,
              });
              const created = await createMutation.mutateAsync(payload);
              if (catalogFile) {
                await uploadCatalogMutation.mutateAsync({
                  agentId: created._id,
                  file: catalogFile,
                });
              }
              setDrawerOpen(false);
              createAgentForm.reset();
            } catch (err) {
              setFormError(
                err instanceof Error
                  ? err.message
                  : "Falha ao criar agente ou enviar catálogo.",
              );
            }
          }}
        />
      </Drawer>
    </div>
  );
}
