import React from "react";
import { cn } from "../../lib/cn";
import EmptyState from "./EmptyState";
import Skeleton from "./Skeleton";

/**
 * DataTable — minimal table with sticky thead, hover rows, divide-y.
 *
 * Props:
 *   columns: [{ key, header, render?(row, index), align?: "left"|"right"|"center", className?, headerClassName? }]
 *   rows: any[]
 *   loading: bool — shows skeleton rows
 *   empty: { title, description, action } | ReactNode
 *   onRowClick?: (row, index) => void
 *   zebra?: bool
 *   getRowKey?: (row, index) => string|number  (default: row.id ?? index)
 *   stickyHeader?: bool (default true)
 */

const ALIGN = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
};

const DataTable = ({
  columns = [],
  rows = [],
  loading = false,
  empty,
  onRowClick,
  zebra = false,
  getRowKey,
  stickyHeader = true,
  className,
}) => {
  const colCount = columns.length || 1;

  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200/60 shadow-card overflow-hidden",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead
            className={cn(
              "bg-surface-muted/70 text-ink-muted",
              stickyHeader && "sticky top-0 z-[1]"
            )}
          >
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "px-4 py-3 text-[11px] font-semibold uppercase tracking-wide",
                    ALIGN[col.align] || ALIGN.left,
                    col.headerClassName
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`s-${i}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton className="h-4 w-full max-w-[160px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="px-4 py-2">
                  {React.isValidElement(empty) ? (
                    empty
                  ) : (
                    <EmptyState
                      title={empty?.title || "Nothing to show"}
                      description={
                        empty?.description ||
                        "There are no records matching this view yet."
                      }
                      action={empty?.action}
                    />
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => {
                const key = getRowKey ? getRowKey(row, i) : row?.id ?? i;
                const clickable = !!onRowClick;
                return (
                  <tr
                    key={key}
                    onClick={clickable ? () => onRowClick(row, i) : undefined}
                    className={cn(
                      "transition-colors",
                      zebra && i % 2 === 1 && "bg-surface-muted/40",
                      clickable && "cursor-pointer hover:bg-brand-50/40"
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          "px-4 py-3 text-ink",
                          ALIGN[col.align] || ALIGN.left,
                          col.className
                        )}
                      >
                        {col.render ? col.render(row, i) : row?.[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
