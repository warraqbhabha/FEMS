import React from "react";
import { cn } from "../../lib/cn";

/**
 * SectionHeader — sub-page section title.
 *
 * Props:
 *   title, subtitle, actions
 */
const SectionHeader = ({ title, subtitle, actions, className }) => {
  return (
    <div
      className={cn(
        "flex items-end justify-between gap-4 mb-3",
        className
      )}
    >
      <div className="min-w-0">
        {title && (
          <h2 className="font-display text-base font-semibold text-ink leading-tight">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
};

export default SectionHeader;
