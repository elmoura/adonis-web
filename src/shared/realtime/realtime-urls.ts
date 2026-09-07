import { hermesUrl } from "../api/hermes-client";

export function conversationsStreamUrl(organizationId: string, agentId: string): string {
  const q = new URLSearchParams({ agentId });
  return hermesUrl(
    `/organizations/${organizationId}/conversations/stream?${q.toString()}`,
  );
}

export function conversationMessagesStreamUrl(
  organizationId: string,
  conversationId: string,
  agentId: string,
): string {
  const q = new URLSearchParams({ agentId });
  return hermesUrl(
    `/organizations/${organizationId}/conversations/${conversationId}/messages/stream?${q.toString()}`,
  );
}
