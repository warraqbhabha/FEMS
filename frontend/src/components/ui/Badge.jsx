import React from "react";
import { cn } from "../../lib/cn";

const VARIANTS = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  success: "bg-brand-50 text-brand-700 ring-brand-200",
  warning: "bg-accent-50 text-accent-700 ring-accent-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
  brand: "bg-brand-600 text-white ring-brand-700/20",
};

/**
 * Badge — compact pill for status / counts.
 *
 * Props:
 *   variant: neutral | success | warning | danger | info | brand
 *   dot: bool — small leading colored dot
 */
const Badge = React.forwardRef(function Badge(
  { variant = "neutral", dot = false, className, children, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset",
        VARIANTS[variant],
        className
      )}
      {...rest}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "neutral" && "bg-slate-500",
            variant === "success" && "bg-brand-600",
            variant === "warning" && "bg-accent-500",
            variant === "danger" && "bg-red-500",
            variant === "info" && "bg-sky-500",
            variant === "brand" && "bg-white"
          )}
        />
      )}
      {children}
    </span>
  );
});

export default Badge;
