/** Valores `status` aceites pela API Hermes (`ListConversationsQueryDto`). */
export const CONVERSATION_STATUS_VALUES = ["open", "waiting", "closed"] as const;

export type ConversationStatusValue = (typeof CONVERSATION_STATUS_VALUES)[number];

/** Labels em português (M1-25). */
export const CONVERSATION_STATUS_LABEL_PT: Record<ConversationStatusValue, string> = {
  open: "Em atendimento",
  waiting: "Aguardando",
  closed: "Finalizada",
};

export function conversationStatusLabel(status: ConversationStatusValue): string {
  return CONVERSATION_STATUS_LABEL_PT[status];
}
