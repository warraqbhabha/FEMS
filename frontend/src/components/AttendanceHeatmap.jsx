import React, { useMemo } from "react";
import { cn } from "../lib/cn";
import { toISODate, formatDate } from "../lib/format";

const parseISODate = (s) => {
  if (!s || typeof s !== "string") return null;
  const parts = s.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

/**
 * AttendanceHeatmap — calendar-style heatmap of N most recent days.
 *
 * Props:
 *   records: array of { date, status }
 *   days: default 60
 *   className
 */

const STATUS_TONE = {
  Present: "bg-brand-500",
  "Half-day": "bg-accent-500",
  Halfday: "bg-accent-500",
  HalfDay: "bg-accent-500",
  Absent: "bg-slate-300",
  Leave: "bg-slate-400",
};

const NO_RECORD_TONE = "bg-slate-100";

function getStatus(record) {
  if (!record) return null;
  return record.status || record.attendanceStatus || record.state || null;
}

function getRecordDate(record) {
  return record?.date || record?.attendanceDate || record?.day || null;
}

function buildDayList(days) {
  const list = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    list.push(d);
  }
  return list;
}

const Legend = () => (
  <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-3 text-[11px] text-ink-muted">
    <span className="inline-flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-sm bg-brand-500" /> Present
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-sm bg-accent-500" /> Half-day
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-sm bg-slate-300" /> Absent
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-sm bg-slate-400" /> Leave
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-sm bg-slate-100 ring-1 ring-slate-200" /> No record
    </span>
  </div>
);

const AttendanceHeatmap = ({ records = [], days = 60, className }) => {
  const byDate = useMemo(() => {
    const map = new Map();
    for (const r of records || []) {
      const dRaw = getRecordDate(r);
      if (!dRaw) continue;
      const key = toISODate(dRaw);
      map.set(key, r);
    }
    return map;
  }, [records]);

  const dayList = useMemo(() => buildDayList(days), [days]);

  return (
    <div className={cn("w-full", className)}>
      <div
        className="grid gap-1.5 grid-cols-7 sm:grid-cols-10 lg:[grid-template-columns:repeat(15,minmax(0,1fr))]"
      >
        {dayList.map((d) => {
          const key = toISODate(d);
          const rec = byDate.get(key);
          const status = getStatus(rec);
          const tone = status ? STATUS_TONE[status] || NO_RECORD_TONE : NO_RECORD_TONE;
          const dateForLabel = parseISODate(key) || d;
          const label = `${formatDate(dateForLabel)} — ${status || "No record"}`;
          return (
            <div
              key={key}
              title={label}
              className={cn(
                "aspect-square w-full rounded-sm",
                tone,
                !status && "ring-1 ring-slate-200"
              )}
            />
          );
        })}
      </div>
      <Legend />
    </div>
  );
};

export default AttendanceHeatmap;
