import { hermesFetch } from "./hermes-client";

export type OrganizationDetail = {
  _id: string;
  name: string;
  ownerId: string | null;
  planType: string;
  createdAt: string;
  updatedAt: string;
  /** Indica token persistido no servidor (o valor do token nunca vem na API). */
  hasWhatsappIntegration: boolean;
  whatsappTokenExpiresAt: string | null;
  facebookBusinessId: string | null;
  whatsappNumbers: Array<{
    metaPhoneNumberId: string;
    displayPhoneNumber: string;
    verifiedName?: string;
    qualityRating?: string;
    codeVerificationStatus?: string;
    nameStatus?: string;
  }>;
  whatsappTokenLastRefreshedAt: string | null;
};

export type OrganizationUser = {
  _id: string;
  email: string;
  role: string;
  accountStatus: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  createdAt: string;
  updatedAt: string;
};

export type OrganizationUsersPage = {
  items: OrganizationUser[];
  page: number;
  pageSize: number;
  total: number;
};

type NestErrorBody = {
  message?: string | string[];
};

function errorMessage(body: NestErrorBody, fallback: string): string {
  if (Array.isArray(body.message)) {
    return body.message[0] ?? fallback;
  }
  if (typeof body.message === "string" && body.message.length > 0) {
    return body.message;
  }
  return fallback;
}

async function authGet<T>(path: string, token: string, fallbackError: string): Promise<T> {
  const res = await hermesFetch({
    path,
    method: "GET",
    token,
  });

  const data = (await res.json().catch(() => ({}))) as T | NestErrorBody;
  if (!res.ok) {
    throw new Error(errorMessage(data as NestErrorBody, fallbackError));
  }
  return data as T;
}

export function fetchOrganizationDetail(
  organizationId: string,
  token: string,
): Promise<OrganizationDetail> {
  return authGet<OrganizationDetail>(
    `/organizations/${organizationId}`,
    token,
    "Não foi possível carregar os detalhes da organização.",
  );
}

export function fetchOrganizationUsers(
  organizationId: string,
  token: string,
  page = 1,
  pageSize = 20,
): Promise<OrganizationUsersPage> {
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  }).toString();

  return authGet<OrganizationUsersPage>(
    `/organizations/${organizationId}/users?${query}`,
    token,
    "Não foi possível carregar os usuários da organização.",
  );
}
