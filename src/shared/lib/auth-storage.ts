/** Chave do JWT de acesso (tenant) no `localStorage`. */
export const AUTH_ACCESS_TOKEN_KEY = "falae_access_token";

export function setAccessToken(token: string): void {
  localStorage.setItem(AUTH_ACCESS_TOKEN_KEY, token);
}

export function getAccessToken(): string | null {
  return localStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
}

export function clearAccessToken(): void {
  localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
}
