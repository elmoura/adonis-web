import { useState } from "react";
import { CheckCircle, WarningCircle } from "phosphor-react";
import { Button } from "../../../shared/components/atoms/Button/Button";
import type { OrganizationDetail } from "../../../shared/api/organization-api";
import { startMetaOauth } from "../../../shared/lib/meta-oauth";

type OrganizationMetaConfigurationTabProps = {
  detail: OrganizationDetail | undefined;
  isDetailPending: boolean;
  orgId: string;
  formatDate: (value: string) => string;
};

function hasMetaAppId(): boolean {
  const appId = import.meta.env.VITE_META_APP_ID;
  return typeof appId === "string" && appId.trim().length > 0;
}

export function OrganizationMetaConfigurationTab({
  detail,
  isDetailPending,
  orgId,
  formatDate,
}: OrganizationMetaConfigurationTabProps) {
  const [metaMessage, setMetaMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text-primary">
          Status da integração Meta
        </h2>
        <Button
          size="sm"
          disabled={!hasMetaAppId()}
          title={
            hasMetaAppId()
              ? undefined
              : "Defina VITE_META_APP_ID no ambiente do front para habilitar o OAuth da Meta."
          }
          onClick={() => {
            try {
              startMetaOauth(orgId);
            } catch (e) {
              setMetaMessage(
                e instanceof Error ? e.message : "Não foi possível iniciar o OAuth.",
              );
            }
          }}
        >
          Conectar Facebook / WhatsApp Business
        </Button>
      </div>

      {metaMessage ? (
        <div
          className="rounded-2xl border border-primary/20 bg-primary-light/35 p-4"
          role="status"
          aria-live="polite"
        >
          <p className="text-sm font-medium text-text-primary">{metaMessage}</p>
        </div>
      ) : null}

      {isDetailPending && !detail ? (
        <p className="text-sm text-text-muted">Carregando status da integração...</p>
      ) : detail ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {detail.hasWhatsappIntegration ? (
              <>
                <CheckCircle className="h-6 w-6 text-emerald-600" weight="fill" aria-hidden />
                <span className="text-sm font-medium text-text-primary">Conectado</span>
              </>
            ) : (
              <>
                <WarningCircle className="h-6 w-6 text-text-muted" weight="duotone" aria-hidden />
                <span className="text-sm font-medium text-text-secondary">Não conectado</span>
              </>
            )}
          </div>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-text-muted">
                Expiração do token
              </dt>
              <dd className="mt-0.5 font-medium text-text-primary">
                {detail.whatsappTokenExpiresAt
                  ? formatDate(detail.whatsappTokenExpiresAt)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-text-muted">
                Última renovação
              </dt>
              <dd className="mt-0.5 font-medium text-text-primary">
                {detail.whatsappTokenLastRefreshedAt
                  ? formatDate(detail.whatsappTokenLastRefreshedAt)
                  : "—"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-text-muted">
                ID Facebook Business
              </dt>
              <dd className="mt-0.5 break-all font-medium text-text-primary">
                {detail.facebookBusinessId ?? "—"}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      <div>
        <h3 className="mb-3 text-sm font-semibold text-text-primary">
          Telefones WhatsApp disponíveis
        </h3>
        {detail && detail.whatsappNumbers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="text-left text-text-secondary">
                  <th className="px-3 py-2 font-medium">Telefone</th>
                  <th className="px-3 py-2 font-medium">Nome verificado</th>
                  <th className="px-3 py-2 font-medium">Qualidade</th>
                  <th className="px-3 py-2 font-medium">Status de verificação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {detail.whatsappNumbers.map((phone) => (
                  <tr key={phone.metaPhoneNumberId} className="hover:bg-primary-light/20">
                    <td className="px-3 py-2 text-text-primary">{phone.displayPhoneNumber}</td>
                    <td className="px-3 py-2 text-text-secondary">
                      {phone.verifiedName ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-text-secondary">
                      {phone.qualityRating ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-text-secondary">
                      {phone.codeVerificationStatus ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-text-muted">
            Nenhum telefone WhatsApp sincronizado com a organização.
          </p>
        )}
      </div>
    </div>
  );
}
