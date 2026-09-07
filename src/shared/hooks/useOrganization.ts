import { useQuery } from "@tanstack/react-query";
import {
  fetchOrganizationDetail,
  fetchOrganizationUsers,
} from "../api/organization-api";
import { getAccessToken } from "../lib/auth-storage";
import { readJwtPayload } from "../lib/jwt";

export const ORGANIZATION_DETAIL_QUERY_KEY = ["organization", "detail"] as const;
export const ORGANIZATION_USERS_QUERY_KEY = ["organization", "users"] as const;

export function useOrganizationAuthContext() {
  const token = getAccessToken();
  const payload = token ? readJwtPayload(token) : null;
  const orgId = payload?.org ?? null;
  const userId = payload?.sub ?? null;

  return {
    token,
    orgId,
    userId,
    isAuthenticated: Boolean(token && orgId),
  };
}

export function useOrganizationDetailQuery() {
  const { token, orgId, isAuthenticated } = useOrganizationAuthContext();

  return useQuery({
    queryKey: [...ORGANIZATION_DETAIL_QUERY_KEY, orgId],
    queryFn: async () => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      return fetchOrganizationDetail(orgId, token);
    },
    enabled: isAuthenticated,
  });
}

export function useOrganizationUsersQuery(page = 1, pageSize = 20) {
  const { token, orgId, isAuthenticated } = useOrganizationAuthContext();

  return useQuery({
    queryKey: [...ORGANIZATION_USERS_QUERY_KEY, orgId, page, pageSize],
    queryFn: async () => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      return fetchOrganizationUsers(orgId, token, page, pageSize);
    },
    enabled: isAuthenticated,
  });
}
