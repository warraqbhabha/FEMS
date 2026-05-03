import React from "react";
import { cn } from "../../lib/cn";
import Icon from "./Icon";

const TONE = {
  success: {
    icon: "check",
    iconWrap: "bg-brand-50 text-brand-700",
    ring: "ring-brand-200",
  },
  error: {
    icon: "alert",
    iconWrap: "bg-red-50 text-red-700",
    ring: "ring-red-200",
  },
  info: {
    icon: "info",
    iconWrap: "bg-sky-50 text-sky-700",
    ring: "ring-sky-200",
  },
};

/**
 * Toast — single toast card.
 * Rendered by ToastProvider; not typically used directly.
 */
const Toast = ({ tone = "info", message, onClose }) => {
  const t = TONE[tone] || TONE.info;
  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex items-start gap-3 w-80 max-w-[92vw] bg-white rounded-xl border border-slate-200/60 shadow-card-lg p-3.5 ring-1 ring-inset",
        t.ring
      )}
    >
      <span
        className={cn(
          "shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-md",
          t.iconWrap
        )}
      >
        <Icon name={t.icon} className="h-4 w-4" />
      </span>
      <p className="flex-1 text-sm text-ink leading-snug pt-0.5">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded text-ink-muted hover:bg-slate-100 hover:text-ink transition"
      >
        <Icon name="close" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default Toast;
