import { clearAccessToken } from "./auth-storage";

/**
 * Trata respostas 401 de forma centralizada.
 * Limpa sessão local e redireciona para /login quando necessário.
 */
export function handleUnauthorizedResponse(status: number): void {
  if (status !== 401) {
    return;
  }
  clearAccessToken();
  if (typeof window === "undefined") {
    return;
  }
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}
