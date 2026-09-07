import { X } from "phosphor-react";
import * as Dialog from "@radix-ui/react-dialog";
import { type ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { cn } from "../../../utils/cn";

type DrawerProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  widthClassName?: string;
};

export function Drawer({
  open,
  title,
  onClose,
  children,
  widthClassName = "max-w-xl",
}: DrawerProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          forceMount
          className={cn(
            "fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]",
            "data-[state=open]:animate-[fade-in_220ms_ease-out]",
            "data-[state=closed]:animate-[fade-out_180ms_ease-in]",
          )}
        />

        <Dialog.Content
          forceMount
          className={cn(
            "fixed inset-y-0 right-0 z-50 h-full w-full",
            "bg-surfaceAlt border-l border-border",
            "focus:outline-none",
            "transform-gpu will-change-transform",
            "data-[state=open]:animate-[drawer-in_260ms_cubic-bezier(0.16,1,0.3,1)]",
            "data-[state=closed]:animate-[drawer-out_200ms_ease-in]",
            widthClassName,
          )}
        >
          <div className="flex h-full flex-col bg-surfaceAlt">
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <Dialog.Title className="text-base font-semibold text-text-primary">
                {title}
              </Dialog.Title>
              <Dialog.Close asChild>
                <Button variant="ghost" size="sm" leftIcon={<X size={16} />}>
                  Fechar
                </Button>
              </Dialog.Close>
            </header>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
