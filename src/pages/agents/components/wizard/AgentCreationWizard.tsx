import { useMemo, useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "../../../../shared/components/atoms/Button/Button";
import { InputField } from "../../../../shared/components/atoms/Input/InputField";
import { SelectField } from "../../../../shared/components/atoms/Select/SelectField";
import { TextAreaField } from "../../../../shared/components/atoms/TextArea/TextAreaField";
import type { CreateAgentFormData } from "../../hooks/useCreateAgentForm";
import { AGENT_TYPE_OPTIONS } from "../../hooks/useCreateAgentForm";
import { buildPromptFromWizardState } from "../../lib/agent-prompt-builder";
import { AgentServiceStepsDnD } from "./AgentServiceStepsDnD";

type Props = {
  form: UseFormReturn<CreateAgentFormData>;
  phoneOptions: Array<{ value: string; label: string }>;
  isPhoneLoading: boolean;
  isSubmitting: boolean;
  onSubmit: (values: CreateAgentFormData) => Promise<void>;
  formError: string | null;
};

type StepKey = "identity" | "flow" | "out_of_scope" | "catalog" | "review";

const stepOrder: StepKey[] = [
  "identity",
  "flow",
  "out_of_scope",
  "catalog",
  "review",
];

function stepTitle(step: StepKey): string {
  if (step === "identity") return "1. Identidade do agente";
  if (step === "flow") return "2. Passos de atendimento";
  if (step === "out_of_scope") return "3. Casos fora de escopo";
  if (step === "catalog") return "4. Catálogo CSV";
  return "5. Revisão e criação";
}

export function AgentCreationWizard({
  form,
  phoneOptions,
  isPhoneLoading,
  isSubmitting,
  onSubmit,
  formError,
}: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = stepOrder[stepIndex];
  const watched = useWatch({
    control: form.control,
  });

  const previewPrompt = useMemo(() => {
    const values = watched ?? form.getValues();
    return buildPromptFromWizardState({
      name: values.name ?? "",
      agentType: values.agentType ?? "outro",
      description: values.description ?? "",
      serviceSteps: (values.serviceSteps ?? []).map((s) => ({
        title: s.title ?? "",
        description: s.description ?? "",
      })),
      outOfScope: values.outOfScope ?? "",
      catalogFileName: values.catalogFile?.name ?? null,
    });
  }, [form, watched]);

  const canGoBack = stepIndex > 0;
  const canGoNext = stepIndex < stepOrder.length - 1;

  async function goNext() {
    const ok = await validateCurrentStep(currentStep, form);
    if (!ok) return;
    setStepIndex((prev) => Math.min(prev + 1, stepOrder.length - 1));
  }

  function goBack() {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        const ok = await validateCurrentStep("review", form);
        if (!ok) return;
        await onSubmit(values);
      })}
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Passo {stepIndex + 1} de {stepOrder.length}
        </p>
        <h3 className="text-base font-semibold text-text-primary">
          {stepTitle(currentStep)}
        </h3>
      </div>

      {currentStep === "identity" ? (
        <div className="space-y-3">
          <InputField form={form} name="name" label="Nome do agente" required />
          <SelectField
            form={form}
            name="agentType"
            label="Tipo do agente"
            options={AGENT_TYPE_OPTIONS.map((v) => ({
              value: v,
              label: v.charAt(0).toUpperCase() + v.slice(1),
            }))}
          />
          <TextAreaField
            form={form}
            name="description"
            label="Breve descrição do que ele deve lidar"
            className="min-h-24"
            required
          />
          <SelectField
            form={form}
            name="metaPhoneNumberId"
            label="Telefone de operação"
            placeholder={
              isPhoneLoading
                ? "Carregando telefones..."
                : phoneOptions.length === 0
                  ? "Nenhum telefone disponível"
                  : "Selecione um telefone"
            }
            options={phoneOptions}
            disabled={isPhoneLoading || phoneOptions.length === 0}
            required
          />
        </div>
      ) : null}

      {currentStep === "flow" ? (
        <div className="space-y-3">
          <p className="text-sm text-text-secondary">
            Configure os passos do atendimento em formato chave/valor e arraste
            para reorganizar a ordem.
          </p>
          <AgentServiceStepsDnD form={form} />
          <FlowDiagram
            steps={(watched?.serviceSteps ?? []).map(
              (s) => (s.title ?? "").trim() || "Sem título",
            )}
          />
        </div>
      ) : null}

      {currentStep === "out_of_scope" ? (
        <TextAreaField
          form={form}
          name="outOfScope"
          label="Casos que o agente não deve atender"
          className="min-h-32"
          placeholder="Ex.: Não negociar preços fora da tabela, não fechar reembolso, não alterar cadastro sensível."
          required
        />
      ) : null}

      {currentStep === "catalog" ? (
        <div className="space-y-3">
          <p className="text-sm text-text-secondary">
            Envie uma planilha <code>.csv</code> com os produtos/serviços
            disponíveis para alimentar o agente. Sempre que disponibilidade ou
            catálogo mudarem, faça novo upload da planilha.
          </p>
          <div>
            <label
              htmlFor="catalog-file"
              className="mb-1.5 block text-sm font-medium text-text-primary"
            >
              Planilha CSV
            </label>
            <input
              id="catalog-file"
              type="file"
              accept=".csv,.CSV,text/csv,application/csv,application/vnd.ms-excel"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text-primary file:mr-3 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? undefined;
                form.setValue("catalogFile", file, { shouldValidate: true });
              }}
            />
            {form.formState.errors.catalogFile?.message ? (
              <p className="mt-1 text-sm text-error">
                {String(form.formState.errors.catalogFile.message)}
              </p>
            ) : null}
            {watched?.catalogFile ? (
              <p className="mt-2 text-xs text-text-muted">
                Ficheiro selecionado: {watched.catalogFile.name}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {currentStep === "review" ? (
        <div className="space-y-3">
          <p className="text-sm text-text-secondary">
            Revise o prompt final em markdown antes de criar o agente.
          </p>
          <pre className="max-h-80 overflow-auto rounded-xl border border-border bg-primary-light/20 p-3 text-xs text-text-primary">
            {previewPrompt}
          </pre>
        </div>
      ) : null}

      {formError ? <p className="text-sm text-error">{formError}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        {canGoBack ? (
          <Button
            type="button"
            variant="secondary"
            onClick={goBack}
            disabled={isSubmitting}
          >
            Voltar
          </Button>
        ) : null}
        {canGoNext ? (
          <Button type="button" onClick={() => void goNext()} disabled={isSubmitting}>
            Próximo
          </Button>
        ) : (
          <Button
            type="submit"
            loading={isSubmitting}
            loadingText="Criando..."
          >
            Criar agente
          </Button>
        )}
      </div>
    </form>
  );
}

async function validateCurrentStep(
  step: StepKey,
  form: UseFormReturn<CreateAgentFormData>,
) {
  if (step === "identity") {
    return form.trigger(["name", "agentType", "description", "metaPhoneNumberId"]);
  }
  if (step === "flow") {
    return form.trigger(["serviceSteps"]);
  }
  if (step === "out_of_scope") {
    return form.trigger(["outOfScope"]);
  }
  if (step === "catalog") {
    return form.trigger(["catalogFile"]);
  }
  return form.trigger();
}

function FlowDiagram({ steps }: { steps: string[] }) {
  if (steps.length === 0) {
    return null;
  }
  return (
    <div className="rounded-xl border border-border bg-primary-light/10 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
        Diagrama dinâmico dos passos
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {steps.map((label, idx) => (
          <div key={`${label}-${idx}`} className="inline-flex items-center gap-2">
            <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-text-primary">
              {idx + 1}. {label}
            </span>
            {idx < steps.length - 1 ? (
              <span className="text-xs text-text-muted">→</span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
