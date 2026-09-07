import * as RadixToast from "@radix-ui/react-toast";
import { X } from "phosphor-react";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  ToastContext,
  type ToastContextValue,
  type ToastInput,
  type ToastVariant,
} from "./toast-context";

type ToastRecord = ToastInput & {
  id: string;
  open: boolean;
};

function variantClass(variant: ToastVariant): string {
  if (variant === "success") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-900";
  }
  if (variant === "error") {
    return "border-error/30 bg-error/10 text-error";
  }
  return "border-primary/30 bg-primary-light/60 text-text-primary";
}

export function AppToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastRecord[]>([]);

  const showToast = useCallback((input: ToastInput) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `toast-${Date.now()}`;
    setItems((prev) => [
      ...prev,
      {
        id,
        open: true,
        variant: input.variant ?? "info",
        title: input.title,
        description: input.description,
        duration: input.duration ?? 4500,
      },
    ]);
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      <RadixToast.Provider swipeDirection="right">
        {children}
        {items.map((item) => (
          <RadixToast.Root
            key={item.id}
            open={item.open}
            duration={item.duration}
            onOpenChange={(open) => {
              setItems((prev) =>
                prev.map((t) => (t.id === item.id ? { ...t, open } : t)),
              );
              if (!open) {
                setTimeout(() => {
                  setItems((prev) => prev.filter((t) => t.id !== item.id));
                }, 180);
              }
            }}
            className={`group relative mb-2 w-[min(92vw,390px)] rounded-xl border px-4 py-3 shadow-md ${variantClass(
              item.variant ?? "info",
            )}`}
          >
            <RadixToast.Title className="pr-7 text-sm font-semibold">
              {item.title}
            </RadixToast.Title>
            {item.description ? (
              <RadixToast.Description className="mt-1 pr-7 text-xs opacity-90">
                {item.description}
              </RadixToast.Description>
            ) : null}
            <RadixToast.Close
              aria-label="Fechar"
              className="absolute right-2 top-2 rounded p-1 opacity-70 transition hover:opacity-100"
            >
              <X size={14} />
            </RadixToast.Close>
          </RadixToast.Root>
        ))}
        <RadixToast.Viewport className="fixed bottom-4 right-4 z-100 flex max-h-screen w-full flex-col p-0 outline-none" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}

