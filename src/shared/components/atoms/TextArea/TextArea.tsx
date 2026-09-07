import {
  forwardRef,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "../../../utils/cn";

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  leadingIcon?: ReactNode;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, label, error, id, leadingIcon, ...props }, ref) => {
    const textAreaId =
      id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full">
        {label ? (
          <label
            htmlFor={textAreaId}
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        ) : null}
        <div className="relative">
          {leadingIcon ? (
            <span
              className="pointer-events-none absolute left-3 top-3 z-10 text-text-muted"
              aria-hidden
            >
              {leadingIcon}
            </span>
          ) : null}
          <textarea
            ref={ref}
            id={textAreaId}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full rounded-md border border-border bg-surfaceAlt px-4 py-2.5 text-sm text-text-primary transition",
              "placeholder:text-text-muted",
              "focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/20",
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

TextArea.displayName = "TextArea";
