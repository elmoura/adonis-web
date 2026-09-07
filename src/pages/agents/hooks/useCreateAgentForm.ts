import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

export const AGENT_TYPE_OPTIONS = [
  "vendas",
  "suporte",
  "financeiro",
  "agendamento",
  "outro",
] as const;

export const createAgentServiceStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, "Informe o título do passo"),
  description: z.string().min(1, "Informe a descrição do passo"),
});

export const createAgentFormSchema = z.object({
  name: z.string().min(1, "Informe o nome do agente"),
  agentType: z.enum(AGENT_TYPE_OPTIONS),
  description: z
    .string()
    .min(1, "Informe uma breve descrição do que o agente deve lidar"),
  metaPhoneNumberId: z
    .string()
    .min(1, "Selecione um telefone da organização"),
  serviceSteps: z
    .array(createAgentServiceStepSchema)
    .min(1, "Adicione pelo menos um passo de atendimento"),
  outOfScope: z
    .string()
    .min(1, "Informe os casos que o agente não deve atender"),
  catalogFile: z
    .custom<File | undefined>(
      (value) => value === undefined || value instanceof File,
      {
      message: "Arquivo inválido.",
    })
    .refine(
      (value) =>
        value === undefined || value.name.toLowerCase().endsWith(".csv"),
      "Somente ficheiros .csv são aceitos",
    ),
});

export type CreateAgentFormData = z.infer<typeof createAgentFormSchema>;

export function createDefaultServiceStep(index = 0): CreateAgentFormData["serviceSteps"][number] {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `step-${Date.now()}-${index}`,
    title: "",
    description: "",
  };
}

export function useCreateAgentForm() {
  return useForm<CreateAgentFormData>({
    resolver: zodResolver(createAgentFormSchema),
    defaultValues: {
      name: "",
      agentType: "vendas",
      description: "",
      metaPhoneNumberId: "",
      serviceSteps: [createDefaultServiceStep(0)],
      outOfScope: "",
      catalogFile: undefined,
    },
  });
}
