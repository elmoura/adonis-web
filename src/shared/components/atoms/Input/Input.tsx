import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../../../utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
  /** Ícone à esquerda do campo (não do label) */
  leadingIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, label, id, leadingIcon, ...props }, ref) => {
    const inputId =
      id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        ) : null}
        <div className="relative">
          {leadingIcon ? (
            <span
              className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted"
              aria-hidden
            >
              {leadingIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text-primary shadow-sm transition",
              "placeholder:text-text-muted",
              "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
              error ? "border-error focus:border-error focus:ring-error/25" : null,
              leadingIcon ? "pl-10" : null,
              className,
            )}
            {...props}
          />
        </div>
        {error ? <p className="mt-1.5 text-sm text-error">{error}</p> : null}
      </div>
    );
  },
);

Input.displayName = "Input";
