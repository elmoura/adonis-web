import { hermesFetch } from "../api/hermes-client";

const META_STATE_KEY = "meta_oauth_state";

export const META_OAUTH_HANDOFF_TYPE = "meta-oauth-handoff";
export const META_OAUTH_MESSAGE_TYPE = "meta-oauth-result";

type StoredMetaState = {
  nonce: string;
  organizationId: string;
  createdAt: number;
  /** Rota interna para voltar após o OAuth (ex.: `/organizacao`). */
  returnPath: string;
};

/** `localhost` vs `127.0.0.1` no mesmo porto contam como mesma app (postMessage). */
export function isSameAppOrigin(a: string, b: string): boolean {
  if (a === b) {
    return true;
  }
  try {
    const ua = new URL(a);
    const ub = new URL(b);
    if (ua.protocol !== ub.protocol || ua.port !== ub.port) {
      return false;
    }
    return isLoopbackHost(ua.hostname) && isLoopbackHost(ub.hostname);
  } catch {
    return false;
  }
}

function isLoopbackHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname === "::1"
  );
}

/** Destino de `opener.postMessage` quando o host do popup e do pai diferem. */
export function getOpenerPostMessageTarget(): string {
  try {
    const o = window.opener;
    if (!o || o.closed) {
      return "*";
    }
    const origin = o.location.origin;
    if (typeof origin === "string" && origin.length > 0) {
      return origin;
    }
  } catch {
    /* cross-origin */
  }
  return "*";
}

function getMetaAppId(): string | null {
  const appId = import.meta.env.VITE_META_APP_ID;
  return typeof appId === "string" && appId.trim() ? appId.trim() : null;
}

export function getMetaRedirectUri(): string {
  const envUri = import.meta.env.VITE_META_REDIRECT_URI;
  if (typeof envUri === "string" && envUri.trim()) {
    return envUri.trim();
  }
  return `${window.location.origin}/oauth/meta/callback`;
}

/**
 * Abre o login Meta num **popup** e grava estado na janela atual (opener).
 * @param returnPath — rota para voltar após sucesso/erro (default: URL atual).
 */
export function startMetaOauth(organizationId: string, returnPath?: string): void {
  const appId = getMetaAppId();
  if (!appId) {
    throw new Error("Defina VITE_META_APP_ID para conectar com a Meta.");
  }

  const resolvedReturn =
    typeof returnPath === "string" && returnPath.startsWith("/")
      ? returnPath
      : `${window.location.pathname}${window.location.search}`;

  const nonce = crypto.randomUUID();
  const statePayload = {
    nonce,
    org: organizationId,
    t: Date.now(),
  };
  const encodedState = btoa(JSON.stringify(statePayload));

  const stored: StoredMetaState = {
    nonce,
    organizationId,
    createdAt: Date.now(),
    returnPath: resolvedReturn,
  };
  const payload = JSON.stringify(stored);
  sessionStorage.setItem(META_STATE_KEY, payload);
  try {
    localStorage.setItem(META_STATE_KEY, payload);
  } catch {
    /* private mode / quota */
  }

  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: getMetaRedirectUri(),
    response_type: "code",
    state: encodedState,
    scope:
      "business_management,whatsapp_business_management,whatsapp_business_messaging",
  });

  const oauthUrl = `https://www.facebook.com/v22.0/dialog/oauth?${params.toString()}`;

  const width = 620;
  const height = 760;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  const popup = window.open(
    oauthUrl,
    "meta-oauth-popup",
    `width=${width},height=${height},left=${Math.max(0, left)},top=${Math.max(
      0,
      top,
    )},resizable=yes,scrollbars=yes`,
  );

  if (!popup) {
    throw new Error(
      "Não foi possível abrir a janela de login da Meta. Verifique bloqueio de pop-up no navegador.",
    );
  }
}

export type MetaOauthConsumedState = {
  organizationId: string;
  returnPath: string;
};

export function consumeMetaState(rawState: string): MetaOauthConsumedState {
  let storedRaw = sessionStorage.getItem(META_STATE_KEY);
  sessionStorage.removeItem(META_STATE_KEY);
  if (!storedRaw) {
    try {
      storedRaw = localStorage.getItem(META_STATE_KEY);
      localStorage.removeItem(META_STATE_KEY);
    } catch {
      storedRaw = null;
    }
  } else {
    try {
      localStorage.removeItem(META_STATE_KEY);
    } catch {
      /* ignore */
    }
  }
  if (!storedRaw) {
    throw new Error("Estado OAuth não encontrado. Inicie a conexão novamente.");
  }

  const stored = JSON.parse(storedRaw) as StoredMetaState;
  if (Date.now() - stored.createdAt > 10 * 60 * 1000) {
    throw new Error("Estado OAuth expirado. Tente conectar novamente.");
  }

  let decoded: { nonce?: string; org?: string } = {};
  try {
    decoded = JSON.parse(atob(rawState)) as { nonce?: string; org?: string };
  } catch {
    throw new Error("State OAuth inválido.");
  }

  if (decoded.nonce !== stored.nonce || decoded.org !== stored.organizationId) {
    throw new Error("State OAuth inválido.");
  }

  const returnPath =
    typeof stored.returnPath === "string" && stored.returnPath.startsWith("/")
      ? stored.returnPath
      : "/organizacao";

  return { organizationId: stored.organizationId, returnPath };
}

/** Remove estado pendente (ex.: OAuth cancelado no popup) e devolve rota de retorno. */
export function clearMetaOauthClientState(): { returnPath: string } {
  let path = "/organizacao";
  try {
    const raw = sessionStorage.getItem(META_STATE_KEY) ?? localStorage.getItem(META_STATE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<StoredMetaState>;
      if (typeof s.returnPath === "string" && s.returnPath.startsWith("/")) {
        path = s.returnPath;
      }
    }
  } catch {
    /* ignore */
  }
  sessionStorage.removeItem(META_STATE_KEY);
  try {
    localStorage.removeItem(META_STATE_KEY);
  } catch {
    /* ignore */
  }
  return { returnPath: path };
}

export async function finishMetaOauth(
  organizationId: string,
  code: string,
  state: string,
  token: string,
): Promise<void> {
  const res = await hermesFetch({
    path: `/organizations/${organizationId}/meta/oauth/callback`,
    method: "POST",
    token,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      code,
      redirectUri: getMetaRedirectUri(),
      state,
    }),
  });

  const body = (await res.json().catch(() => ({}))) as { message?: string | string[] };
  if (!res.ok) {
    if (res.status === 403) {
      throw new Error(
        "Sem permissão para conectar. Apenas o proprietário ou um administrador da organização pode concluir esta etapa.",
      );
    }
    if (res.status === 401) {
      throw new Error("Sessão expirada ou inválida. Faça login novamente e tente de novo.");
    }
    const msg = Array.isArray(body.message)
      ? body.message[0]
      : body.message ?? "Falha ao concluir conexão com Meta.";
    throw new Error(msg);
  }
}
