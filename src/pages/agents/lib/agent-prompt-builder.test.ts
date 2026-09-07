import { describe, expect, it } from "vitest";
import { buildPromptFromWizardState } from "./agent-prompt-builder";

describe("buildPromptFromWizardState", () => {
  it("monta prompt markdown com seções do wizard", () => {
    const prompt = buildPromptFromWizardState({
      name: "Agente XPTO",
      agentType: "suporte",
      description: "Resolver dúvidas de onboarding",
      serviceSteps: [
        { title: "Saudação", description: "Cumprimentar e confirmar contexto." },
        { title: "Diagnóstico", description: "Identificar problema principal." },
      ],
      outOfScope: "Não tratar reembolsos financeiros.",
      catalogFileName: "catalogo.csv",
    });

    expect(prompt).toContain("## Identidade do agente");
    expect(prompt).toContain("Tipo do agente: Suporte");
    expect(prompt).toContain("## Fluxo de atendimento");
    expect(prompt).toContain("### Passo 1");
    expect(prompt).toContain("## Casos fora de escopo");
    expect(prompt).toContain("## Catálogo");
    expect(prompt).toContain("`catalogo.csv`");
  });

  it("aplica fallback legível para campos vazios", () => {
    const prompt = buildPromptFromWizardState({
      name: "   ",
      agentType: "outro",
      description: "",
      serviceSteps: [],
      outOfScope: "   ",
      catalogFileName: null,
    });

    expect(prompt).toContain("- Nome do agente: -");
    expect(prompt).toContain("- O que este agente deve lidar: -");
    expect(prompt).toContain("- Sem passos definidos.");
    expect(prompt).toContain("- Não informado.");
  });
});
