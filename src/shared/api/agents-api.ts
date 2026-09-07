import { hermesFetch } from "./hermes-client";

export type Agent = {
  _id: string;
  organizationId: string;
  name: string;
  description: string;
  whatsappPhone: string;
  metaPhoneNumberId: string | null;
  prompt: string;
  createdAt: string;
  updatedAt: string;
};

export type ListAgentsResponse = {
  items: Agent[];
  page: number;
  pageSize: number;
  total: number;
};

export type CreateAgentInput = {
  name: string;
  description: string;
  whatsappPhone: string;
  /** `phone_number_id` da Meta para roteamento inbound (recomendado). */
  metaPhoneNumberId?: string;
  prompt: string;
};

type NestErrorBody = {
  message?: string | string[];
};

function readError(body: NestErrorBody, fallback: string): string {
  if (Array.isArray(body.message)) {
    return body.message[0] ?? fallback;
  }
  if (typeof body.message === "string" && body.message.length > 0) {
    return body.message;
  }
  return fallback;
}

export async function listAgents(
  organizationId: string,
  token: string,
  page = 1,
  pageSize = 50,
  nameContains?: string,
): Promise<ListAgentsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (nameContains?.trim()) {
    params.set("name", nameContains.trim());
  }
  const query = params.toString();

  const res = await hermesFetch({
    path: `/organizations/${organizationId}/agents?${query}`,
    token,
  });

  const data = (await res.json().catch(() => ({}))) as
    | ListAgentsResponse
    | NestErrorBody;
  if (!res.ok) {
    throw new Error(readError(data as NestErrorBody, "Falha ao listar agentes."));
  }

  return data as ListAgentsResponse;
}

export async function createAgent(
  organizationId: string,
  token: string,
  payload: CreateAgentInput,
): Promise<Agent> {
  const res = await hermesFetch({
    path: `/organizations/${organizationId}/agents`,
    method: "POST",
    token,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as Agent | NestErrorBody;
  if (!res.ok) {
    throw new Error(readError(data as NestErrorBody, "Falha ao criar agente."));
  }

  return data as Agent;
}

export type UploadAgentCatalogCsvOutput = {
  importedRows: number;
  qdrantCollection: string;
};

export async function uploadAgentCatalogCsv(
  organizationId: string,
  token: string,
  agentId: string,
  file: File,
): Promise<UploadAgentCatalogCsvOutput> {
  const body = new FormData();
  body.append("file", file);

  const res = await hermesFetch({
    path: `/organizations/${organizationId}/agents/${agentId}/catalog/csv`,
    method: "POST",
    token,
    body,
  });

  const data = (await res.json().catch(() => ({}))) as
    | UploadAgentCatalogCsvOutput
    | NestErrorBody;
  if (!res.ok) {
    throw new Error(
      readError(data as NestErrorBody, "Falha ao enviar catálogo CSV."),
    );
  }
  return data as UploadAgentCatalogCsvOutput;
}

export async function deleteAgent(
  organizationId: string,
  token: string,
  agentId: string,
): Promise<void> {
  const res = await hermesFetch({
    path: `/organizations/${organizationId}/agents/${agentId}`,
    method: "DELETE",
    token,
  });

  if (res.ok) {
    return;
  }

  const data = (await res.json().catch(() => ({}))) as NestErrorBody;
  throw new Error(readError(data, "Falha ao remover agente."));
}
