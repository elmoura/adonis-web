import type { ConversationStatusValue } from "../lib/conversation-status";
import { hermesFetch } from "./hermes-client";

export type ConversationMessage = {
  id: string;
  direction: "inbound" | "outbound";
  body: string;
  sentAt: string;
};

export type AgentConversation = {
  id: string;
  /** Agente dono da conversa (devolvido pelo summary da API). */
  agentId: string;
  contactName: string;
  contactPhone: string;
  status: "open" | "waiting" | "closed";
  score: number | null;
  flags: string[];
  messages: ConversationMessage[];
  updatedAt: string;
};

export type SendConversationManualMessageInput = {
  text: string;
  idempotencyKey: string;
};

export type SendConversationManualMessageOutput = {
  messageId: string;
  deduplicated: boolean;
  whatsappMessageId: string | null;
  sentAt: string;
};

type NestErrorBody = {
  message?: string | string[];
};

type ListConversationsApiItem = {
  _id: string;
  agentId?: string;
  contactDisplayName: string | null;
  contactWaId: string | null;
  status: "open" | "waiting" | "closed";
  lastMessagePreview: string | null;
  updatedAt: string;
};

type ListConversationsApiResponse = {
  items: ListConversationsApiItem[];
  page: number;
  pageSize: number;
  total: number;
};

type ListMessagesApiItem = {
  _id: string;
  direction: "inbound" | "outbound";
  text: string | null;
  metaMessageId: string | null;
  createdAt: string;
};

type ListMessagesApiResponse = {
  items: ListMessagesApiItem[];
  page: number;
  pageSize: number;
  total: number;
};

export type ListConversationMessagesResult = {
  items: ConversationMessage[];
  page: number;
  pageSize: number;
  total: number;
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

function formatWaAsPhone(wa: string | null): string {
  if (!wa) {
    return "";
  }
  const d = wa.replace(/\D/g, "");
  return d ? `+${d}` : "";
}

/**
 * Lista conversas por agente (hermes-api GET .../conversations).
 * @param status Filtro opcional alinhado ao backend.
 */
export async function listConversationsByAgent(
  organizationId: string,
  token: string,
  agentId: string,
  page = 1,
  pageSize = 100,
  status?: ConversationStatusValue,
): Promise<AgentConversation[]> {
  const params = new URLSearchParams({
    agentId,
    page: String(page),
    pageSize: String(pageSize),
  });
  if (status) {
    params.set("status", status);
  }
  const res = await hermesFetch({
    path: `/organizations/${organizationId}/conversations?${params.toString()}`,
    token,
  });

  const data = (await res.json().catch(() => ({}))) as
    | ListConversationsApiResponse
    | NestErrorBody;
  if (!res.ok) {
    throw new Error(
      readError(data as NestErrorBody, "Falha ao listar conversas."),
    );
  }

  const body = data as ListConversationsApiResponse;
  return body.items.map((item) => {
    const phone = formatWaAsPhone(item.contactWaId);

    return {
      id: item._id,
      agentId: item.agentId ?? agentId,
      contactName: item.contactDisplayName?.trim() || "Contato",
      contactPhone: phone || "—",
      status: item.status,
      score: null,
      flags: [],
      messages: [],
      updatedAt: item.updatedAt,
    };
  });
}

/**
 * Histórico paginado (API devolve `createdAt` descendente; o caller pode inverter para o feed).
 * Requer `agentId` igual ao da conversa.
 */
export async function listConversationMessages(
  organizationId: string,
  token: string,
  conversationId: string,
  agentId: string,
  page = 1,
  pageSize = 100,
): Promise<ListConversationMessagesResult> {
  const params = new URLSearchParams({
    agentId,
    page: String(page),
    pageSize: String(pageSize),
  });
  const res = await hermesFetch({
    path: `/organizations/${organizationId}/conversations/${conversationId}/messages?${params.toString()}`,
    token,
  });

  const data = (await res.json().catch(() => ({}))) as
    | ListMessagesApiResponse
    | NestErrorBody;
  if (!res.ok) {
    throw new Error(
      readError(data as NestErrorBody, "Falha ao carregar mensagens da conversa."),
    );
  }

  const body = data as ListMessagesApiResponse;
  const items: ConversationMessage[] = body.items.map((m) => ({
    id: m._id,
    direction: m.direction,
    body: m.text ?? "",
    sentAt: m.createdAt,
  }));

  return {
    items,
    page: body.page,
    pageSize: body.pageSize,
    total: body.total,
  };
}

/** Junta páginas da API (sem duplicar `id`) e ordena cronologicamente (mais antiga primeiro). */
export function mergeConversationMessagesPages(
  pages: ListConversationMessagesResult[],
): ConversationMessage[] {
  const map = new Map<string, ConversationMessage>();
  for (const page of pages) {
    for (const m of page.items) {
      map.set(m.id, m);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime(),
  );
}

export async function sendConversationManualMessage(
  organizationId: string,
  token: string,
  conversationId: string,
  payload: SendConversationManualMessageInput,
): Promise<SendConversationManualMessageOutput> {
  const res = await hermesFetch({
    path: `/organizations/${organizationId}/conversations/${conversationId}/messages`,
    method: "POST",
    token,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as
    | SendConversationManualMessageOutput
    | NestErrorBody;
  if (!res.ok) {
    throw new Error(
      readError(data as NestErrorBody, "Falha ao enviar mensagem manual."),
    );
  }

  return data as SendConversationManualMessageOutput;
}
