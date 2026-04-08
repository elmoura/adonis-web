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
  /** Estilo visual (default: primary = gradiente corporativo). */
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

/**
 * Gradiente explícito (sem depender só do tailwind.config).
 * Azul corporativo → centro mais claro (sem indigo escuro no meio).
 */
const PRIMARY_GRADIENT =
  "bg-[linear-gradient(128deg,#155DFC_0%,#3B82F6_38%,#60A5FA_58%,#5B6CFF_100%)]";

const variantClasses: Record<ButtonVariant, string> = {
  primary: cn(
    "relative isolate overflow-hidden border-0",
    // Contraste garantido: texto sempre branco sobre o gradiente
    "text-white [color-scheme:light]",
    "[text-shadow:0_1px_1px_rgba(0,0,0,0.1)]",
    PRIMARY_GRADIENT,
    "shadow-lg shadow-[#2563EB]/30",
    "ring-1 ring-inset ring-white/35",
    "before:pointer-events-none before:absolute before:inset-0 before:z-0 before:rounded-[inherit]",
    "before:bg-gradient-to-t before:from-transparent before:to-white/22 before:opacity-0 before:transition-opacity before:duration-200",
    "hover:shadow-xl hover:shadow-[#3B82F6]/35 hover:before:opacity-100",
    "active:scale-[0.98] active:shadow-md",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
    "disabled:opacity-60 disabled:shadow-none disabled:before:opacity-0 disabled:active:scale-100",
  ),
  secondary: cn(
    "border border-border bg-surface text-text-primary shadow-sm",
    "ring-1 ring-transparent",
    "hover:border-primary/25 hover:bg-primary-light/60 hover:shadow-md",
    "active:scale-[0.99]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
    "disabled:opacity-50",
  ),
  ghost: cn(
    "border-0 bg-transparent text-primary",
    "hover:bg-primary-light/70",
    "active:scale-[0.99]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2",
    "disabled:opacity-50",
  ),
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-9 rounded-lg px-3 py-2 text-xs font-semibold",
  md: "min-h-11 rounded-xl px-4 py-2.5 text-sm font-semibold",
  lg: "min-h-12 rounded-xl px-5 py-3 text-base font-semibold",
};

const innerGapClasses: Record<ButtonSize, string> = {
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

/** Cor do rótulo/ícones por variante (herdam `currentColor` nos SVGs). */
const contentToneClasses: Record<ButtonVariant, string> = {
  primary: "text-white [&_svg]:text-white",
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
