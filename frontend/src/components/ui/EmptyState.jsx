import React from "react";
import { cn } from "../../lib/cn";
import Icon from "./Icon";

/**
 * EmptyState — centered placeholder for empty lists/sections.
 *
 * Props:
 *   icon — ReactNode (defaults to inbox)
 *   title, description
 *   action — optional ReactNode (e.g. <Button>)
 */
const EmptyState = ({ icon, title, description, action, className }) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-10 px-6",
        className
      )}
    >
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-muted mb-4">
        {icon ?? <Icon name="inbox" className="h-6 w-6" />}
      </div>
      {title && (
        <h4 className="font-display text-base font-semibold text-ink">{title}</h4>
      )}
      {description && (
        <p className="text-sm text-ink-muted mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
