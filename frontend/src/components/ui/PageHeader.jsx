import React from "react";
import { cn } from "../../lib/cn";

/**
 * PageHeader — top-of-page title block.
 *
 * Props:
 *   title      — string | ReactNode (uses display font, text-2xl)
 *   subtitle   — optional secondary line (ink-muted)
 *   eyebrow    — optional small uppercase label above title
 *   actions    — ReactNode rendered at right-side
 *   compact    — bool: tighter sizing for mobile shell pages
 */
const PageHeader = ({ title, subtitle, eyebrow, actions, compact = false, className }) => {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4",
        compact ? "mb-3" : "mb-6",
        className
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700 mb-1.5">
            {eyebrow}
          </p>
        )}
        {title && (
          <h1
            className={cn(
              "font-display font-bold text-ink leading-tight",
              compact ? "text-lg" : "text-2xl"
            )}
          >
            {title}
          </h1>
        )}
        {subtitle && (
          <p
            className={cn(
              "text-ink-muted",
              compact ? "text-xs mt-0.5" : "text-sm mt-1"
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>
      )}
    </div>
  );
};

export default PageHeader;
