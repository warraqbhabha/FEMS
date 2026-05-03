import React from "react";
import { cn } from "../../lib/cn";
import Icon from "./Icon";

const VARIANTS = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-card disabled:hover:bg-brand-600",
  secondary:
    "bg-slate-100 text-ink hover:bg-slate-200 active:bg-slate-300 disabled:hover:bg-slate-100",
  outline:
    "bg-white text-ink border border-slate-300 hover:bg-slate-50 active:bg-slate-100 disabled:hover:bg-white",
  danger:
    "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-card disabled:hover:bg-red-600",
  subtle:
    "bg-brand-50 text-brand-700 hover:bg-brand-100 active:bg-brand-200 disabled:hover:bg-brand-50",
  ghost:
    "bg-transparent text-ink-muted hover:bg-slate-100 hover:text-ink disabled:hover:bg-transparent",
};

const SIZES = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

/**
 * Button — supports variants, sizes, loading, icon slots.
 *
 * Props:
 *   variant: primary | secondary | outline | danger | subtle | ghost
 *   size: sm | md | lg
 *   loading: bool — replaces leftIcon with spinner, disables click
 *   leftIcon / rightIcon: ReactNode
 *   fullWidth: bool
 */
const Button = React.forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className,
    children,
    type = "button",
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-md transition-colors",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-1 focus-visible:ring-offset-surface",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        fullWidth && "w-full",
        className
      )}
      {...rest}
    >
      {loading ? (
        <Icon name="spinner" className="h-4 w-4 animate-spin" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      {children && <span className="truncate">{children}</span>}
      {!loading && rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
});

export default Button;
