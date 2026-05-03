import React from "react";
import { cn } from "../../lib/cn";

/**
 * StatTile — KPI tile for dashboards.
 *
 * Props:
 *   label    — small uppercase caption
 *   value    — the headline number / string
 *   delta    — optional, e.g. "+8%" or "-3"
 *   deltaTone — positive | negative | neutral
 *   icon     — ReactNode rendered inside the tinted square
 *   tone     — brand | accent | info | danger (controls icon tint)
 */

const TONE = {
  brand: "bg-brand-50 text-brand-700",
  accent: "bg-accent-50 text-accent-700",
  info: "bg-sky-50 text-sky-700",
  danger: "bg-red-50 text-red-700",
};

const DELTA = {
  positive: "bg-brand-50 text-brand-700 ring-brand-200",
  negative: "bg-red-50 text-red-700 ring-red-200",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200",
};

const StatTile = ({
  label,
  value,
  delta,
  deltaTone = "neutral",
  icon,
  tone = "brand",
  className,
}) => {
  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200/60 shadow-card p-5",
        "flex items-start gap-4",
        className
      )}
    >
      {icon && (
        <div
          className={cn(
            "shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-lg",
            TONE[tone]
          )}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </p>
        <p className="font-display text-2xl font-bold text-ink mt-1 tabular-nums leading-tight">
          {value}
        </p>
        {delta != null && delta !== "" && (
          <span
            className={cn(
              "mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset",
              DELTA[deltaTone]
            )}
          >
            {delta}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatTile;
