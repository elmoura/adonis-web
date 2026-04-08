type JwtPayload = {
  sub?: string;
  org?: string;
  exp?: number;
};

function decodeBase64Url(raw: string): string {
  const normalized = raw.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  const padded = pad ? normalized + "=".repeat(4 - pad) : normalized;
  return atob(padded);
}

export function readJwtPayload(token: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  try {
    const json = decodeBase64Url(parts[1] ?? "");
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}
