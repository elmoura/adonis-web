import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getAccessToken } from "../../shared/lib/auth-storage";
import {
  META_OAUTH_MESSAGE_TYPE,
  consumeMetaState,
  finishMetaOauth,
} from "../../shared/lib/meta-oauth";
import { Button } from "../../shared/components/atoms/Button/Button";

export function MetaOauthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Finalizando conexão com a Meta...");
  const isPopup = window.opener != null && !window.opener.closed;

  useEffect(() => {
    const run = async () => {
      const error = params.get("error_description") ?? params.get("error");
      if (error) {
        setStatus("error");
        setMessage(`Meta retornou erro: ${error}`);
        if (isPopup) {
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: false,
              message: `Meta retornou erro: ${error}`,
            },
            window.location.origin,
          );
        }
        return;
      }

      const code = params.get("code");
      const state = params.get("state");
      const token = getAccessToken();
      if (!code || !state || !token) {
        setStatus("error");
        setMessage("Parâmetros OAuth ausentes. Refaça a conexão.");
        if (isPopup) {
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: false,
              message: "Parâmetros OAuth ausentes. Refaça a conexão.",
            },
            window.location.origin,
          );
        }
        return;
      }

      try {
        const organizationId = consumeMetaState(state);
        await finishMetaOauth(organizationId, code, token);
        setStatus("success");
        setMessage("Conexão com Facebook Business concluída com sucesso.");
        if (isPopup) {
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: true,
              organizationId,
            },
            window.location.origin,
          );
          setTimeout(() => window.close(), 300);
          return;
        }
        setTimeout(() => {
          navigate("/organizacao", { replace: true });
        }, 1200);
      } catch (err) {
        setStatus("error");
        const errorMessage =
          err instanceof Error ? err.message : "Falha ao concluir OAuth.";
        setMessage(errorMessage);
        if (isPopup) {
          window.opener?.postMessage(
            {
              type: META_OAUTH_MESSAGE_TYPE,
              success: false,
              message: errorMessage,
            },
            window.location.origin,
          );
        }
      }
    };

    void run();
  }, [isPopup, navigate, params]);

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl items-center justify-center px-4">
      <div className="w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-text-primary">Conexão Meta</h1>
        <p className="mt-3 text-sm text-text-secondary">{message}</p>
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
        {isPopup ? (
          <p className="mt-4 text-xs text-text-muted">
            Esta janela será fechada automaticamente.
          </p>
        ) : null}
      </div>
    </div>
  );
}
