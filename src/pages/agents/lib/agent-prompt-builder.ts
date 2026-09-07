import type { CreateAgentFormData } from "../hooks/useCreateAgentForm";

function clean(value: string): string {
  return value.replace(/\r\n/g, "\n").trim().replace(/\n{3,}/g, "\n\n");
}

function formatAgentType(agentType: CreateAgentFormData["agentType"]): string {
  const labels: Record<CreateAgentFormData["agentType"], string> = {
    vendas: "Vendas",
    suporte: "Suporte",
    financeiro: "Financeiro",
    agendamento: "Agendamento",
    outro: "Outro",
  };
  return labels[agentType];
}

export function buildPromptFromWizardState(input: {
  name: string;
  agentType: CreateAgentFormData["agentType"];
  description: string;
  serviceSteps: Array<{ title: string; description: string }>;
  outOfScope: string;
  catalogFileName?: string | null;
}): string {
  const name = clean(input.name);
  const summary = clean(input.description);
  const outOfScope = clean(input.outOfScope);

  const flowLines = input.serviceSteps
    .map((s, idx) => {
      const title = clean(s.title);
      const description = clean(s.description);
      if (!title && !description) {
        return "";
      }
      return [
        `### Passo ${idx + 1} — ${title || "Sem título"}`,
        description || "- Sem descrição.",
      ].join("\n");
    })
    .filter((line) => line.length > 0);

  const catalogLine = input.catalogFileName?.trim()
    ? `Arquivo de catálogo selecionado: \`${input.catalogFileName.trim()}\`.`
    : "Nenhum arquivo de catálogo selecionado no momento.";

  const sections = [
    "## Identidade do agente",
    `- Nome do agente: ${name || "-"}`,
    `- Tipo do agente: ${formatAgentType(input.agentType)}`,
    `- O que este agente deve lidar: ${summary || "-"}`,
    "",
    "## Fluxo de atendimento",
    flowLines.length > 0 ? flowLines.join("\n\n") : "- Sem passos definidos.",
    "",
    "## Casos fora de escopo",
    outOfScope || "- Não informado.",
    "",
    "## Catálogo",
    catalogLine,
    "A planilha CSV alimenta os produtos/serviços disponíveis. Em qualquer mudança de disponibilidade, reenvie o CSV.",
  ];

  return sections.join("\n");
}
