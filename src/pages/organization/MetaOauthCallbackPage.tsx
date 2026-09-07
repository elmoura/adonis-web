import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { getAccessToken } from "../../shared/lib/auth-storage";
import {
  META_OAUTH_MESSAGE_TYPE,
  consumeMetaState,
  finishMetaOauth,
  getOpenerPostMessageTarget,
} from "../../shared/lib/meta-oauth";
import { Button } from "../../shared/components/atoms/Button/Button";
import {
  ORGANIZATION_DETAIL_QUERY_KEY,
  ORGANIZATION_USERS_QUERY_KEY,
} from "../../shared/hooks/useOrganization";

export function MetaOauthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Finalizando conexão com a Meta...");
  const isPopup = window.opener != null && !window.opener.closed;

  useEffect(() => {
    const run = async () => {
      const oauthError = params.get("error_description") ?? params.get("error");
      const code = params.get("code");
      const state = params.get("state");
      const pmTarget = getOpenerPostMessageTarget();

      if (oauthError) {
        setStatus("error");
        setMessage(`Meta retornou erro: ${oauthError}`);
        if (isPopup) {
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: false,
              message: `Meta retornou erro: ${oauthError}`,
            },
            pmTarget,
          );
          window.close();
        }
        return;
      }

      if (!code || !state) {
        setStatus("error");
        setMessage("Parâmetros OAuth ausentes. Refaça a conexão.");
        if (isPopup) {
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: false,
              message: "Parâmetros OAuth ausentes. Refaça a conexão.",
            },
            pmTarget,
          );
          window.close();
        }
        return;
      }

      if (isPopup) {
        try {
          const consumed = consumeMetaState(state);
          const token = getAccessToken();
          if (!token) {
            throw new Error("Sessão expirada. Faça login novamente e tente de novo.");
          }
          await finishMetaOauth(consumed.organizationId, code, state, token);
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: true,
              returnPath: consumed.returnPath,
            },
            pmTarget,
          );
          window.close();
          return;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Falha ao concluir OAuth.";
          setStatus("error");
          setMessage(msg);
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: false,
              message: msg,
            },
            pmTarget,
          );
          window.close();
          return;
        }
      }

      const token = getAccessToken();
      if (!token) {
        setStatus("error");
        setMessage("Sessão expirada. Faça login novamente e tente de novo.");
        return;
      }

      let returnPath = "/organizacao";
      try {
        const consumed = consumeMetaState(state);
        returnPath = consumed.returnPath;
        await finishMetaOauth(consumed.organizationId, code, state, token);
        await queryClient.invalidateQueries({ queryKey: [...ORGANIZATION_DETAIL_QUERY_KEY] });
        await queryClient.invalidateQueries({ queryKey: [...ORGANIZATION_USERS_QUERY_KEY] });
        setStatus("success");
        setMessage("Conexão com Facebook Business concluída com sucesso.");
        setTimeout(() => {
          void navigate(returnPath, { replace: true, state: { metaOauthSuccess: true } });
        }, 1200);
      } catch (err) {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Falha ao concluir OAuth.");
      }
    };

    void run();
  }, [isPopup, navigate, params, queryClient]);

  if (isPopup) {
    return (
      <div className="mx-auto flex min-h-[40vh] w-full max-w-2xl items-center justify-center px-4">
        <p className="text-sm text-text-secondary">Concluindo…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl items-center justify-center px-4">
      <div className="w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <h1 id="meta-oauth-title" className="text-xl font-semibold text-text-primary">
          Conexão Meta
        </h1>
        <div
          className="mt-3 text-sm text-text-secondary"
          role="status"
          aria-live="polite"
          aria-busy={status === "loading"}
          aria-labelledby="meta-oauth-title"
        >
          {message}
        </div>
        {status === "loading" ? (
          <div className="mt-6">
            <Button loading fullWidth>
              Processando
            </Button>
          </div>
        ) : null}
        {status === "error" ? (
          <div className="mt-6">
            <Link to="/organizacao">
              <Button fullWidth variant="secondary">
                Voltar para organização
              </Button>
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
