import React from "react";
import { cn } from "../../lib/cn";

const Select = React.forwardRef(function Select(
  { className, error, helperText, children, ...rest },
  ref
) {
  const hasError = !!error;
  const errorText = typeof error === "string" ? error : null;

  return (
    <div className="w-full">
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "block w-full appearance-none rounded-md border border-slate-300 bg-white text-ink",
            "h-10 pl-3 pr-9 text-sm shadow-sm transition-colors",
            "focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/40",
            "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed",
            hasError && "border-red-400 focus:border-red-500 focus:ring-red-500/30",
            className
          )}
          {...rest}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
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

export default Select;
