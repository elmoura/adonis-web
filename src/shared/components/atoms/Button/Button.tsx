import { CircleNotch } from "phosphor-react";
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../../../utils/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Estilo visual (default: primary dark). */
  variant?: ButtonVariant;
  /** Tamanho do padding e tipografia. */
  size?: ButtonSize;
  /** Ocupa 100% da largura do container. */
  fullWidth?: boolean;
  /** Mostra spinner e desabilita clique. */
  loading?: boolean;
  /** Texto durante `loading` (se omitido, mantém `children`). */
  loadingText?: string;
  /** Ícone à esquerda do rótulo. */
  leftIcon?: ReactNode;
  /** Ícone à direita do rótulo. */
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: cn(
    "border border-[#111111] bg-[#111111] text-white",
    "hover:bg-white hover:text-[#111111] hover:scale-110",
    "active:bg-[#2c6415] active:text-white active:scale-[0.85]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/40 focus-visible:ring-offset-2",
    "disabled:opacity-55 disabled:hover:scale-100 disabled:active:scale-100",
  ),
  secondary: cn(
    "border border-[#111111] bg-transparent text-[#111111]",
    "hover:scale-110",
    "active:scale-[0.85]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/30 focus-visible:ring-offset-2",
    "disabled:opacity-50",
  ),
  ghost: cn(
    "border-0 bg-transparent text-primary",
    "hover:bg-black/5",
    "active:scale-[0.9]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2",
    "disabled:opacity-50",
  ),
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-9 rounded px-3 py-2 text-xs font-normal",
  md: "min-h-11 rounded px-3.5 py-2.5 text-sm font-normal",
  lg: "min-h-12 rounded px-4 py-3 text-base font-normal",
};

const innerGapClasses: Record<ButtonSize, string> = {
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

/** Cor do rótulo/ícones por variante (herdam `currentColor` nos SVGs). */
const contentToneClasses: Record<ButtonVariant, string> = {
  primary: "text-inherit [&_svg]:text-current",
  secondary: "text-text-primary [&_svg]:text-text-primary",
  ghost: "text-primary [&_svg]:text-primary",
};

const iconSize = (size: ButtonSize) =>
  size === "lg" ? 22 : size === "sm" ? 16 : 18;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth,
      loading = false,
      loadingText,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled ?? loading;
    const label =
      loading && loadingText !== undefined ? loadingText : children;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          "inline-flex items-center justify-center font-semibold tracking-tight transition duration-200 ease-out",
          "select-none",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          loading && "cursor-wait",
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            "relative z-10 inline-flex min-w-0 items-center justify-center",
            innerGapClasses[size],
            contentToneClasses[variant],
          )}
        >
          {loading ? (
            <CircleNotch
              className="shrink-0 animate-spin"
              weight="bold"
              aria-hidden
              size={iconSize(size)}
            />
          ) : leftIcon ? (
            <span className="inline-flex shrink-0">{leftIcon}</span>
          ) : null}

          <span className="min-w-0 truncate">{label}</span>

          {!loading && rightIcon ? (
            <span className="inline-flex shrink-0">{rightIcon}</span>
          ) : null}
        </span>
      </button>
    );
  },
);

Button.displayName = "Button";
