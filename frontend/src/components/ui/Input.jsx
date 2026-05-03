import React from "react";
import { cn } from "../../lib/cn";

const FIELD_BASE =
  "block w-full rounded-md border border-slate-300 bg-white text-ink placeholder:text-slate-400 " +
  "px-3 h-10 text-sm shadow-sm transition-colors " +
  "focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/40 " +
  "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed";

/**
 * Input — text/number/etc. with consistent styling.
 *
 * Props:
 *   leftSlot, rightSlot — small adornments inside the field (icons, units).
 *   error — string or bool; renders red border + optional helper text.
 *   helperText — small caption below the field.
 */
const Input = React.forwardRef(function Input(
  { className, leftSlot, rightSlot, error, helperText, ...rest },
  ref
) {
  const hasError = !!error;
  const errorText = typeof error === "string" ? error : null;

  return (
    <div className="w-full">
      <div className="relative">
        {leftSlot && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {leftSlot}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            FIELD_BASE,
            leftSlot && "pl-9",
            rightSlot && "pr-9",
            hasError && "border-red-400 focus:border-red-500 focus:ring-red-500/30",
            className
          )}
          {...rest}
        />
        {rightSlot && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            {rightSlot}
          </span>
        )}
      </div>
      {(errorText || helperText) && (
        <p
          className={cn(
            "mt-1.5 text-xs",
            hasError ? "text-red-600" : "text-ink-muted"
          )}
        >
          {errorText || helperText}
        </p>
      )}
    </div>
  );
});

export default Input;
