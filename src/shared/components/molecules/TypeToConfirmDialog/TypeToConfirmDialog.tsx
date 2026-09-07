import { X } from "phosphor-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useState, type ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { Input } from "../../atoms/Input/Input";
import { cn } from "../../../utils/cn";

export type TypeToConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Texto que o utilizador deve reproduzir à letra para habilitar a confirmação. */
  exactMatch: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isPending?: boolean;
  /** Erro da última tentativa (ex.: API). */
  errorText?: string | null;
  onConfirm: () => void | Promise<void>;
};

export function TypeToConfirmDialog({
  open,
  onOpenChange,
  title,
  exactMatch,
  description,
  confirmLabel = "Confirmar exclusão",
  cancelLabel = "Cancelar",
  isPending = false,
  errorText,
  onConfirm,
}: TypeToConfirmDialogProps) {
  const [typed, setTyped] = useState("");

  const canConfirm = typed === exactMatch && !isPending;

  return (
    <Dialog.Root
      key={`${open}-${exactMatch}`}
      open={open}
      onOpenChange={(next) => {
        if (!next && isPending) {
          return;
        }
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          forceMount
          className={cn(
            "fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px]",
            "data-[state=open]:animate-[fade-in_220ms_ease-out]",
            "data-[state=closed]:animate-[fade-out_180ms_ease-in]",
          )}
        />
        <Dialog.Content
          forceMount
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-xl",
            "focus:outline-none",
            "data-[state=open]:animate-[fade-in_220ms_ease-out]",
            "data-[state=closed]:animate-[fade-out_180ms_ease-in]",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="text-base font-semibold text-text-primary">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={isPending}
                className="rounded-lg p-1 text-text-muted transition hover:bg-primary-light/40 hover:text-text-primary disabled:opacity-50"
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </Dialog.Close>
          </div>

          {description ? (
            <Dialog.Description className="mt-2 text-sm text-text-secondary">
              {description}
            </Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">
              Digite o nome exatamente como exibido para confirmar.
            </Dialog.Description>
          )}

          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
              Digite o nome exatamente:{" "}
              <span className="font-mono text-text-primary">{exactMatch}</span>
            </p>
            <Input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={exactMatch}
              disabled={isPending}
              autoComplete="off"
              aria-invalid={typed.length > 0 && !canConfirm ? true : undefined}
            />
            {errorText ? (
              <p className="text-sm text-error" role="alert">
                {errorText}
              </p>
            ) : null}
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button type="button" variant="secondary" disabled={isPending}>
                {cancelLabel}
              </Button>
            </Dialog.Close>
            <Button
              type="button"
              variant="primary"
              disabled={!canConfirm}
              loading={isPending}
              loadingText="Excluindo..."
              onClick={() => void onConfirm()}
            >
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
