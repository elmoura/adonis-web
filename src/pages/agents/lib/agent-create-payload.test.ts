import { describe, expect, it } from "vitest";
import { buildCreateAgentPayload } from "./agent-create-payload";

describe("buildCreateAgentPayload", () => {
  it("gera payload com prompt contendo campos do wizard", () => {
    const result = buildCreateAgentPayload({
      values: {
        name: "Agente Onboarding",
        agentType: "suporte",
        description: "Ajudar clientes novos",
        metaPhoneNumberId: "meta-1",
        serviceSteps: [
          { id: "1", title: "Saudação", description: "Cumprimentar." },
          { id: "2", title: "Diagnóstico", description: "Entender contexto." },
        ],
        outOfScope: "Não fazer cancelamento financeiro.",
        catalogFile: undefined,
      },
      organizationPhones: [
        { metaPhoneNumberId: "meta-1", displayPhoneNumber: "+55 11 99999-9999" },
      ],
    });

    expect(result.payload.whatsappPhone).toBe("+5511999999999");
    expect(result.payload.prompt).toContain("## Identidade do agente");
    expect(result.payload.prompt).toContain("Agente Onboarding");
    expect(result.payload.prompt).toContain("### Passo 1");
    expect(result.payload.prompt).toContain("Não fazer cancelamento financeiro.");
  });

  it("falha quando telefone não pode ser resolvido", () => {
    expect(() =>
      buildCreateAgentPayload({
        values: {
          name: "Agente X",
          agentType: "vendas",
          description: "desc",
          metaPhoneNumberId: "nao-existe",
          serviceSteps: [{ id: "1", title: "A", description: "B" }],
          outOfScope: "C",
          catalogFile: undefined,
        },
        organizationPhones: [],
      }),
    ).toThrow("Não foi possível resolver o telefone selecionado.");
  });
});
