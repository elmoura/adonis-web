import { hermesFetch } from "./hermes-client";

export type LoginCredentials = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  tokenType: string;
};

type NestErrorBody = {
  message?: string | string[];
  statusCode?: number;
};

function messageFromBody(body: NestErrorBody): string {
  const m = body.message;
  if (Array.isArray(m)) {
    return m[0] ?? "Credenciais inválidas.";
  }
  if (typeof m === "string" && m.length > 0) {
    return m;
  }
  return "Não foi possível entrar. Tente novamente.";
}

export async function loginWithPassword(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const res = await hermesFetch({
    path: "/auth/login",
    method: "POST",
    redirectOnUnauthorized: false,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: credentials.email,
      password: credentials.password,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as
    | LoginResponse
    | NestErrorBody;

  if (!res.ok) {
    throw new Error(messageFromBody(data as NestErrorBody));
  }

  return data as LoginResponse;
}
