import React from "react";
import { cn } from "../../lib/cn";

/**
 * Label — small uppercase form label.
 * Pair with Input/Textarea/Select via htmlFor.
 */
const Label = React.forwardRef(function Label(
  { className, required = false, children, ...rest },
  ref
) {
  return (
    <label
      ref={ref}
      className={cn(
        "block text-xs font-semibold uppercase tracking-wide text-ink-muted mb-1.5",
        className
      )}
      {...rest}
    >
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
});

export default Label;
