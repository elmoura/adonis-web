import type { CreateAgentInput } from "../../../shared/api/agents-api";
import type { CreateAgentFormData } from "../hooks/useCreateAgentForm";
import { buildPromptFromWizardState } from "./agent-prompt-builder";

function displayPhoneToE164(display: string): string {
  const digits = display.replace(/\D/g, "");
  if (!digits) {
    return "";
  }
  return `+${digits}`;
}

export function buildCreateAgentPayload(input: {
  values: CreateAgentFormData;
  organizationPhones: Array<{ metaPhoneNumberId: string; displayPhoneNumber: string }>;
}): { payload: CreateAgentInput; catalogFile?: File } {
  const selected = input.organizationPhones.find(
    (p) => p.metaPhoneNumberId === input.values.metaPhoneNumberId,
  );
  const whatsappPhone = selected
    ? displayPhoneToE164(selected.displayPhoneNumber)
    : "";
  if (!whatsappPhone) {
    throw new Error("Não foi possível resolver o telefone selecionado.");
  }

  const prompt = buildPromptFromWizardState({
    name: input.values.name,
    agentType: input.values.agentType,
    description: input.values.description,
    serviceSteps: input.values.serviceSteps,
    outOfScope: input.values.outOfScope,
    catalogFileName: input.values.catalogFile?.name ?? null,
  });

  return {
    payload: {
      name: input.values.name,
      description: input.values.description,
      whatsappPhone,
      metaPhoneNumberId: input.values.metaPhoneNumberId,
      prompt,
    },
    catalogFile: input.values.catalogFile,
  };
}
