import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button } from "../../shared/components/atoms/Button/Button";
import {
  useOrganizationAuthContext,
  useOrganizationDetailQuery,
  useOrganizationUsersQuery,
} from "../../shared/hooks/useOrganization";
import { META_OAUTH_MESSAGE_TYPE, startMetaOauth } from "../../shared/lib/meta-oauth";

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return "-";
  }
  return d.toLocaleString("pt-BR");
}

export function OrganizationDetailsPage() {
  const { token, orgId, isAuthenticated } = useOrganizationAuthContext();
  const {
    data: detail,
    isPending: isDetailPending,
    error: detailError,
    refetch: refetchDetail,
  } = useOrganizationDetailQuery();
  const {
    data: users,
    isPending: isUsersPending,
    error: usersError,
    refetch: refetchUsers,
  } = useOrganizationUsersQuery(1, 20);

  const errorMessage =
    (detailError instanceof Error ? detailError.message : null) ??
    (usersError instanceof Error ? usersError.message : null);
  const isLoading = isDetailPending || isUsersPending;
  const [metaMessage, setMetaMessage] = useState<string | null>(null);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) {
        return;
      }

      const payload = event.data as
        | {
            type?: string;
            success?: boolean;
            message?: string;
          }
        | undefined;

      if (payload?.type !== META_OAUTH_MESSAGE_TYPE) {
        return;
      }

      if (payload.success) {
        setMetaMessage("Facebook Business conectado com sucesso.");
        void refetchDetail();
        void refetchUsers();
      } else {
        setMetaMessage(payload.message ?? "Falha ao conectar com Facebook Business.");
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [refetchDetail, refetchUsers]);

  if (!token || !orgId || !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Organização</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Detalhes da organização e usuários vinculados.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => {
              if (!orgId) {
                return;
              }
              startMetaOauth(orgId);
            }}
          >
            Conectar Facebook Business
          </Button>
          <Link to="/agentes" className="text-sm font-medium text-primary hover:text-primary-dark">
            Ver agentes →
          </Link>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-error/30 bg-error/5 p-4">
          <p className="text-sm font-medium text-error">{errorMessage}</p>
          <div className="mt-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void refetchDetail();
                void refetchUsers();
              }}
            >
              Tentar novamente
            </Button>
          </div>
        </div>
      ) : null}
      {metaMessage ? (
        <div className="rounded-2xl border border-primary/20 bg-primary-light/35 p-4">
          <p className="text-sm font-medium text-text-primary">{metaMessage}</p>
        </div>
      ) : null}

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-text-primary">Detalhes da organização</h2>
        {isLoading && !detail ? (
          <p className="text-sm text-text-muted">Carregando detalhes...</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-primary-light/40 p-4">
              <p className="text-xs uppercase tracking-wide text-text-muted">Nome</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">{detail?.name ?? "-"}</p>
            </div>
            <div className="rounded-xl bg-primary-light/40 p-4">
              <p className="text-xs uppercase tracking-wide text-text-muted">Plano</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">{detail?.planType ?? "-"}</p>
            </div>
            <div className="rounded-xl bg-primary-light/40 p-4">
              <p className="text-xs uppercase tracking-wide text-text-muted">Owner ID</p>
              <p className="mt-1 break-all text-sm font-semibold text-text-primary">{detail?.ownerId ?? "-"}</p>
            </div>
            <div className="rounded-xl bg-primary-light/40 p-4">
              <p className="text-xs uppercase tracking-wide text-text-muted">Criada em</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {detail ? formatDate(detail.createdAt) : "-"}
              </p>
            </div>
            <div className="rounded-xl bg-primary-light/40 p-4">
              <p className="text-xs uppercase tracking-wide text-text-muted">Atualizada em</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {detail ? formatDate(detail.updatedAt) : "-"}
              </p>
            </div>
            <div className="rounded-xl bg-primary-light/40 p-4">
              <p className="text-xs uppercase tracking-wide text-text-muted">ID da organização</p>
              <p className="mt-1 break-all text-sm font-semibold text-text-primary">{detail?._id ?? "-"}</p>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-text-primary">Usuários da organização</h2>
          <p className="text-sm text-text-secondary">Total: {users?.total ?? 0}</p>
        </div>

        {isLoading && !users ? (
          <p className="text-sm text-text-muted">Carregando usuários...</p>
        ) : users && users.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Nome</th>
                  <th className="px-3 py-2 font-medium">E-mail</th>
                  <th className="px-3 py-2 font-medium">Papel</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Telefone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.items.map((user) => (
                  <tr key={user._id} className="hover:bg-primary-light/20">
                    <td className="px-3 py-2 text-text-primary">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="px-3 py-2 text-text-secondary">{user.email}</td>
                    <td className="px-3 py-2 capitalize text-text-primary">{user.role}</td>
                    <td className="px-3 py-2 capitalize text-text-primary">{user.accountStatus}</td>
                    <td className="px-3 py-2 text-text-secondary">{user.phoneNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-text-muted">Nenhum usuário encontrado para esta organização.</p>
        )}
      </section>
    </div>
  );
}
