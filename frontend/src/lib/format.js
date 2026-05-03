/**
 * format.js — small set of pure date/time formatting helpers.
 * No dependencies; uses Intl + Date.
 */

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function toDate(input) {
  if (input instanceof Date) return input;
  if (input == null) return null;
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

/**
 * timeAgo — "5m ago", "2h ago", "3d ago", or "Apr 12" (more than a week).
 */
export function timeAgo(input) {
  const d = toDate(input);
  if (!d) return "—";
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 30) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  if (days < 7) return `${days}d ago`;
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

/**
 * formatDate — "Apr 12, 2026"
 */
export function formatDate(input) {
  const d = toDate(input);
  if (!d) return "—";
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/**
 * formatTime — "8:42 AM"
 */
export function formatTime(input) {
  const d = toDate(input);
  if (!d) return "—";
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  const mm = m < 10 ? `0${m}` : `${m}`;
  return `${h}:${mm} ${ampm}`;
}

/**
 * formatHours — "8h 30m" given check-in / check-out timestamps.
 * Returns "—" if either side is missing.
 */
export function formatHours(checkIn, checkOut) {
  const a = toDate(checkIn);
  const b = toDate(checkOut);
  if (!a || !b) return "—";
  let ms = b.getTime() - a.getTime();
  if (ms < 0) return "—";
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

/**
 * toISODate — yyyy-mm-dd in local time.
 */
export function toISODate(input) {
  const d = toDate(input) || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
