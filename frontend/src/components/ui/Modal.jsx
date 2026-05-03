import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";
import Icon from "./Icon";

/**
 * Modal — accessible overlay dialog rendered via portal.
 *
 * Props:
 *   open — bool
 *   onClose — () => void
 *   title — string | ReactNode
 *   description — optional secondary line
 *   footer — ReactNode (action buttons)
 *   size — sm | md | lg | xl
 *   children — body content
 *   closeOnOverlay — default true
 */
const SIZE = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

const Modal = ({
  open,
  onClose,
  title,
  description,
  footer,
  size = "md",
  closeOnOverlay = true,
  children,
}) => {
  // ESC to close + lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={() => closeOnOverlay && onClose?.()}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-default"
        tabIndex={-1}
      />

      {/* Card */}
      <div
        className={cn(
          "relative w-full bg-white rounded-xl shadow-card-lg border border-slate-200/60",
          "flex flex-col max-h-[90vh] overflow-hidden",
          SIZE[size]
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100">
            <div className="min-w-0">
              {title && (
                <h2 className="font-display text-lg font-semibold text-ink leading-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-ink-muted mt-1">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-slate-100 hover:text-ink transition"
              aria-label="Close"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="px-6 py-5 overflow-y-auto">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2 bg-surface-muted/50">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
