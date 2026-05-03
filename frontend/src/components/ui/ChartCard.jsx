import React from "react";
import { cn } from "../../lib/cn";

/**
 * ChartCard — wraps a Recharts chart with consistent header.
 *
 * Props:
 *   title       — string
 *   subtitle    — optional secondary line
 *   action      — ReactNode rendered at top-right (e.g. <Select />)
 *   height      — chart container px (default 280)
 *   children    — pass a <ResponsiveContainer>...</ResponsiveContainer>
 *                 OR raw chart; we wrap with full width.
 */
const ChartCard = ({
  title,
  subtitle,
  action,
  height = 280,
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200/60 shadow-card",
        className
      )}
    >
      {(title || subtitle || action) && (
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-3">
          <div className="min-w-0">
            {title && (
              <h3 className="font-display text-base font-semibold text-ink leading-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="px-4 pb-5 pt-1">
        <div style={{ height }} className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ChartCard;
