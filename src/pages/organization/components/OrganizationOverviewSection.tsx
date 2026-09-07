import type { OrganizationDetail } from "../../../shared/api/organization-api";

type OrganizationOverviewSectionProps = {
  detail: OrganizationDetail | undefined;
  isLoading: boolean;
  formatDate: (value: string) => string;
};

export function OrganizationOverviewSection({
  detail,
  isLoading,
  formatDate,
}: OrganizationOverviewSectionProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        Detalhes da organização
      </h2>
      {isLoading && !detail ? (
        <p className="text-sm text-text-muted">Carregando detalhes...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-primary-light/40 p-4">
            <p className="text-xs uppercase tracking-wide text-text-muted">Nome</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              {detail?.name ?? "-"}
            </p>
          </div>
          <div className="rounded-xl bg-primary-light/40 p-4">
            <p className="text-xs uppercase tracking-wide text-text-muted">Plano</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              {detail?.planType ?? "-"}
            </p>
          </div>
          <div className="rounded-xl bg-primary-light/40 p-4">
            <p className="text-xs uppercase tracking-wide text-text-muted">Owner ID</p>
            <p className="mt-1 break-all text-sm font-semibold text-text-primary">
              {detail?.ownerId ?? "-"}
            </p>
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
            <p className="text-xs uppercase tracking-wide text-text-muted">
              ID da organização
            </p>
            <p className="mt-1 break-all text-sm font-semibold text-text-primary">
              {detail?._id ?? "-"}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
