import { useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../shared/components/atoms/Button/Button";
import { TabSwitcher } from "../../shared/components/molecules/TabSwitcher/TabSwitcher";
import { useAppToast } from "../../shared/components/organisms/Toast/toast-context";
import {
  useOrganizationAuthContext,
  useOrganizationDetailQuery,
  useOrganizationUsersQuery,
} from "../../shared/hooks/useOrganization";
import { OrganizationMetaConfigurationTab } from "./components/OrganizationMetaConfigurationTab";
import { OrganizationOverviewSection } from "./components/OrganizationOverviewSection";
import { OrganizationUsersTab } from "./components/OrganizationUsersTab";

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return "-";
  }
  return d.toLocaleString("pt-BR");
}

export function OrganizationDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useAppToast();
  const oauthLocationState = location.state as {
    metaOauthSuccess?: boolean;
    metaOauthError?: string;
  } | null;
  const oauthSuccess = oauthLocationState?.metaOauthSuccess === true;
  const oauthErrorFlash =
    typeof oauthLocationState?.metaOauthError === "string"
      ? oauthLocationState.metaOauthError
      : null;

  const { orgId, userId } = useOrganizationAuthContext();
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
  } = useOrganizationUsersQuery(1, 100);

  const errorMessage =
    (detailError instanceof Error ? detailError.message : null) ??
    (usersError instanceof Error ? usersError.message : null);
  const isLoading = isDetailPending || isUsersPending;

  const canManageMetaIntegration = useMemo(() => {
    if (!userId || !detail) {
      return false;
    }
    if (detail.ownerId === userId) {
      return true;
    }
    const self = users?.items.find((u) => u._id === userId);
    return self?.role === "admin";
  }, [userId, detail, users?.items]);

  const usersTab = {
    id: "users",
    label: "Usuários",
    content: <OrganizationUsersTab users={users} isLoading={isLoading} />,
  };

  const metaTab = {
    id: "meta",
    label: "Configuração Meta",
    content: (
      <OrganizationMetaConfigurationTab
        detail={detail}
        isDetailPending={isDetailPending}
          orgId={orgId ?? ""}
        formatDate={formatDate}
      />
    ),
  };

  const tabs = canManageMetaIntegration ? [usersTab, metaTab] : [usersTab];

  useEffect(() => {
    if (!oauthSuccess && !oauthErrorFlash) {
      return;
    }
    if (oauthSuccess) {
      showToast({
        variant: "success",
        title: "Facebook Business conectado",
        description: "A conexão com a Meta foi concluída com sucesso.",
      });
    } else if (oauthErrorFlash) {
      showToast({
        variant: "error",
        title: "Falha na conexão com a Meta",
        description: oauthErrorFlash,
      });
    }
    void navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, navigate, oauthErrorFlash, oauthSuccess, showToast]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Organização
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Detalhes da organização e usuários vinculados.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/agentes"
            className="text-sm font-medium text-primary hover:text-primary-dark"
          >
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
      {!canManageMetaIntegration && !isLoading ? (
        <p className="text-sm text-text-secondary">
          Apenas o proprietário da organização ou um administrador pode iniciar
          a conexão com a Meta.
        </p>
      ) : null}

      <OrganizationOverviewSection
        detail={detail}
        isLoading={isLoading}
        formatDate={formatDate}
      />

      <div className="shadow-sm rounded-lg">
        <TabSwitcher items={tabs} defaultTabId="users" />
      </div>
    </div>
  );
}
