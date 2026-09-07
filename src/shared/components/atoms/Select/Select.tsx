import {
  forwardRef,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "../../../utils/cn";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  placeholder?: string;
  options: SelectOption[];
  leadingIcon?: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      error,
      id,
      options,
      placeholder,
      leadingIcon,
      ...props
    },
    ref,
  ) => {
    const selectId =
      id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full">
        {label ? (
          <label
            htmlFor={selectId}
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
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full rounded-md border border-border bg-surfaceAlt px-4 py-2.5 text-sm text-text-primary transition",
              "focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/20",
              "disabled:cursor-not-allowed disabled:opacity-60",
              error ? "border-error focus:border-error focus:ring-error/25" : null,
              leadingIcon ? "pl-10" : null,
              className,
            )}
            {...props}
          >
            {placeholder ? <option value="">{placeholder}</option> : null}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
        {error ? <p className="mt-1.5 text-sm text-error">{error}</p> : null}
      </div>
    );
  },
);

Select.displayName = "Select";
