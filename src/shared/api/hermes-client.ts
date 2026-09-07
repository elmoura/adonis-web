import { getApiBaseUrl } from "../lib/api-base-url";
import { handleUnauthorizedResponse } from "../lib/http-auth";

type HermesFetchInput = {
  path: string;
  method?: string;
  token?: string;
  headers?: HeadersInit;
  body?: BodyInit | null;
  signal?: AbortSignal;
  redirectOnUnauthorized?: boolean;
};

function resolveHermesUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

export async function hermesFetch(input: HermesFetchInput): Promise<Response> {
  const headers = new Headers(input.headers);
  if (input.token) {
    headers.set("Authorization", `Bearer ${input.token}`);
  }

  const res = await fetch(resolveHermesUrl(input.path), {
    method: input.method ?? "GET",
    headers,
    body: input.body,
    signal: input.signal,
  });

  if (input.redirectOnUnauthorized !== false) {
    handleUnauthorizedResponse(res.status);
  }

  return res;
}

export function hermesUrl(path: string): string {
  return resolveHermesUrl(path);
}
