import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DotsSixVertical, Trash } from "phosphor-react";
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "../../../../shared/components/atoms/Button/Button";
import { Input } from "../../../../shared/components/atoms/Input/Input";
import { TextArea } from "../../../../shared/components/atoms/TextArea/TextArea";
import type { CreateAgentFormData } from "../../hooks/useCreateAgentForm";
import { createDefaultServiceStep } from "../../hooks/useCreateAgentForm";

type Props = {
  form: UseFormReturn<CreateAgentFormData>;
};

function SortableStepCard({
  id,
  index,
  form,
  onRemove,
}: {
  id: string;
  index: number;
  form: UseFormReturn<CreateAgentFormData>;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const titlePath = `serviceSteps.${index}.title` as const;
  const descriptionPath = `serviceSteps.${index}.description` as const;
  const titleErr = form.formState.errors.serviceSteps?.[index]?.title?.message;
  const descErr =
    form.formState.errors.serviceSteps?.[index]?.description?.message;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-xl border border-border bg-surface p-3 shadow-sm"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs text-text-muted">
          <button
            type="button"
            className="rounded p-1 hover:bg-primary-light/40"
            aria-label={`Mover passo ${index + 1}`}
            {...attributes}
            {...listeners}
          >
            <DotsSixVertical size={16} />
          </button>
          Passo {index + 1}
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onRemove}
          leftIcon={<Trash size={14} />}
        >
          Remover
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-[220px_1fr]">
        <Controller
          control={form.control}
          name={titlePath}
          render={({ field }) => (
            <Input
              label="Título do passo"
              placeholder="Ex.: Qualificação inicial"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              error={typeof titleErr === "string" ? titleErr : undefined}
            />
          )}
        />
        <Controller
          control={form.control}
          name={descriptionPath}
          render={({ field }) => (
            <TextArea
              label="Descrição"
              placeholder="Explique o que o agente deve fazer neste passo"
              className="min-h-24"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              error={typeof descErr === "string" ? descErr : undefined}
            />
          )}
        />
      </div>
    </div>
  );
}

export function AgentServiceStepsDnD({ form }: Props) {
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "serviceSteps",
    keyName: "fieldKey",
  });
  const sensors = useSensors(useSensor(PointerSensor));

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const oldIndex = fields.findIndex((f) => f.id === active.id);
    const newIndex = fields.findIndex((f) => f.id === over.id);
    if (oldIndex < 0 || newIndex < 0) {
      return;
    }
    const reordered = arrayMove(form.getValues("serviceSteps"), oldIndex, newIndex);
    replace(reordered);
  }

  return (
    <div className="space-y-3">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={fields.map((f) => f.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {fields.map((field, idx) => (
              <SortableStepCard
                key={field.fieldKey}
                id={field.id}
                index={idx}
                form={form}
                onRemove={() => {
                  if (fields.length > 1) {
                    remove(idx);
                  }
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={() => append(createDefaultServiceStep(fields.length))}
      >
        Adicionar passo
      </Button>
    </div>
  );
}
