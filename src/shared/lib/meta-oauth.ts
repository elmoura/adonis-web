import { getApiBaseUrl } from "./api-base-url";

const META_STATE_KEY = "meta_oauth_state";
export const META_OAUTH_MESSAGE_TYPE = "meta-oauth-result";

type StoredMetaState = {
  nonce: string;
  organizationId: string;
  createdAt: number;
};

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

export function startMetaOauth(organizationId: string): void {
  const appId = getMetaAppId();
  if (!appId) {
    throw new Error("Defina VITE_META_APP_ID para conectar com a Meta.");
  }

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
  };
  sessionStorage.setItem(META_STATE_KEY, JSON.stringify(stored));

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

export function consumeMetaState(rawState: string): string {
  const storedRaw = sessionStorage.getItem(META_STATE_KEY);
  sessionStorage.removeItem(META_STATE_KEY);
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

  return stored.organizationId;
}

export async function finishMetaOauth(
  organizationId: string,
  code: string,
  token: string,
): Promise<void> {
  const base = getApiBaseUrl();
  const res = await fetch(
    `${base}/organizations/${organizationId}/meta/oauth/callback`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        code,
        redirectUri: getMetaRedirectUri(),
      }),
    },
  );

  const body = (await res.json().catch(() => ({}))) as { message?: string | string[] };
  if (!res.ok) {
    const msg = Array.isArray(body.message)
      ? body.message[0]
      : body.message ?? "Falha ao concluir conexão com Meta.";
    throw new Error(msg);
  }
}
