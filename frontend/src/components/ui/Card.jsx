import React from "react";
import { cn } from "../../lib/cn";

/**
 * Card — surface primitive.
 * Compose with Card.Header / Title / Description / Content / Footer.
 */
const Card = React.forwardRef(function Card({ className, as: Tag = "div", ...rest }, ref) {
  return (
    <Tag
      ref={ref}
      className={cn(
        "bg-white rounded-xl border border-slate-200/60 shadow-card",
        className
      )}
      {...rest}
    />
  );
});

export const CardHeader = ({ className, ...rest }) => (
  <div
    className={cn(
      "px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-4",
      className
    )}
    {...rest}
  />
);

export const CardTitle = ({ className, as: Tag = "h3", ...rest }) => (
  <Tag
    className={cn(
      "font-display text-lg font-semibold text-ink leading-tight",
      className
    )}
    {...rest}
  />
);

export const CardDescription = ({ className, ...rest }) => (
  <p className={cn("text-sm text-ink-muted mt-1", className)} {...rest} />
);

export const CardContent = ({ className, ...rest }) => (
  <div className={cn("px-6 py-5", className)} {...rest} />
);

export const CardFooter = ({ className, ...rest }) => (
  <div
    className={cn(
      "px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2",
      className
    )}
    {...rest}
  />
);

export default Card;
