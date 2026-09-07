import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAgent,
  deleteAgent,
  listAgents,
  uploadAgentCatalogCsv,
  type CreateAgentInput,
} from "../api/agents-api";
import { useOrganizationAuthContext } from "./useOrganization";

export const AGENTS_QUERY_KEY = ["agents"] as const;

export function useAgentsQuery(
  page = 1,
  pageSize = 50,
  nameContains?: string,
) {
  const { token, orgId, isAuthenticated } = useOrganizationAuthContext();

  return useQuery({
    queryKey: [...AGENTS_QUERY_KEY, orgId, page, pageSize, nameContains ?? ""],
    queryFn: async () => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      return listAgents(orgId, token, page, pageSize, nameContains);
    },
    enabled: isAuthenticated,
  });
}

export function useCreateAgentMutation() {
  const queryClient = useQueryClient();
  const { token, orgId } = useOrganizationAuthContext();

  return useMutation({
    mutationFn: async (payload: CreateAgentInput) => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      return createAgent(orgId, token, payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: AGENTS_QUERY_KEY,
      });
    },
  });
}

export function useDeleteAgentMutation() {
  const queryClient = useQueryClient();
  const { token, orgId } = useOrganizationAuthContext();

  return useMutation({
    mutationFn: async (agentId: string) => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      await deleteAgent(orgId, token, agentId);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: AGENTS_QUERY_KEY,
      });
    },
  });
}

export function useUploadAgentCatalogCsvMutation() {
  const { token, orgId } = useOrganizationAuthContext();

  return useMutation({
    mutationFn: async (input: { agentId: string; file: File }) => {
      if (!token || !orgId) {
        throw new Error("Sessão inválida.");
      }
      return uploadAgentCatalogCsv(orgId, token, input.agentId, input.file);
    },
  });
}
