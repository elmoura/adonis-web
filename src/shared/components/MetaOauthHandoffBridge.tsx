import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { getAccessToken } from "../lib/auth-storage";
import {
  META_OAUTH_MESSAGE_TYPE,
  clearMetaOauthClientState,
  isSameAppOrigin,
} from "../lib/meta-oauth";
import {
  ORGANIZATION_DETAIL_QUERY_KEY,
  ORGANIZATION_USERS_QUERY_KEY,
} from "../hooks/useOrganization";

/**
 * Escuta `postMessage` do popup OAuth e conclui o fluxo na janela principal.
 */
export function MetaOauthHandoffBridge() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (!isSameAppOrigin(event.origin, window.location.origin)) {
        return;
      }

      const data = event.data as Record<string, unknown> | undefined;
      if (!data || typeof data !== "object") {
        return;
      }

      if (data.type !== META_OAUTH_MESSAGE_TYPE) {
        return;
      }

      if (data.success === false) {
        const msg =
          typeof data.message === "string" && data.message.length > 0
            ? data.message
            : "Falha na conexão com a Meta.";
        const { returnPath } = clearMetaOauthClientState();
        void navigate(returnPath, { replace: true, state: { metaOauthError: msg } });
        return;
      }

      if (data.success === true) {
        const token = getAccessToken();
        if (!token) {
          void navigate("/login", { replace: true });
          return;
        }
        const returnPath =
          typeof data.returnPath === "string" && data.returnPath.startsWith("/")
            ? data.returnPath
            : "/organizacao";
        clearMetaOauthClientState();
        void queryClient.invalidateQueries({
          queryKey: [...ORGANIZATION_DETAIL_QUERY_KEY],
        });
        void queryClient.invalidateQueries({
          queryKey: [...ORGANIZATION_USERS_QUERY_KEY],
        });
        void navigate(returnPath, { replace: true, state: { metaOauthSuccess: true } });
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [navigate, queryClient]);

  return null;
}
