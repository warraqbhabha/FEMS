import React from "react";
import { cn } from "../../lib/cn";

const Textarea = React.forwardRef(function Textarea(
  { className, error, helperText, rows = 4, ...rest },
  ref
) {
  const hasError = !!error;
  const errorText = typeof error === "string" ? error : null;

  return (
    <div className="w-full">
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          "block w-full rounded-md border border-slate-300 bg-white text-ink placeholder:text-slate-400",
          "px-3 py-2 text-sm shadow-sm transition-colors resize-y",
          "focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/40",
          "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed",
          hasError && "border-red-400 focus:border-red-500 focus:ring-red-500/30",
          className
        )}
        {...rest}
      />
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

export default Textarea;
