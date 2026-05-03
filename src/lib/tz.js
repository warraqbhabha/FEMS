/**
 * Timezone helpers used by the report aggregations.
 *
 * The frontend attaches an `X-Timezone-Offset` header on every report request
 * (e.g. `+05:00`). These helpers convert between a YYYY-MM-DD string interpreted
 * as a local date in that offset, and the UTC instants needed to filter Mongo
 * timestamps that are stored in UTC.
 */

function parseTzMinutes(tz) {
  if (!tz || typeof tz !== 'string') return 0;
  const m = tz.match(/^([+-])(\d{2}):?(\d{2})$/);
  if (!m) return 0;
  const sign = m[1] === '-' ? -1 : 1;
  return sign * (parseInt(m[2], 10) * 60 + parseInt(m[3], 10));
}

/**
 * Given start and end YYYY-MM-DD strings interpreted as local dates in `tz`,
 * return the UTC instants that bracket the local day window.
 */
function localDayWindow(startDateStr, endDateStr, tz) {
  const offset = parseTzMinutes(tz);
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const [ey, em, ed] = endDateStr.split('-').map(Number);
  const startMs = Date.UTC(sy, sm - 1, sd, 0, 0, 0, 0) - offset * 60000;
  const endMs = Date.UTC(ey, em - 1, ed, 0, 0, 0, 0) - offset * 60000 + 24 * 3600 * 1000 - 1;
  return { start: new Date(startMs), end: new Date(endMs) };
}

/**
 * "Today" as the user perceives it in their timezone, formatted YYYY-MM-DD.
 */
function localTodayString(tz) {
  const offset = parseTzMinutes(tz);
  const localNow = new Date(Date.now() + offset * 60000);
  const y = localNow.getUTCFullYear();
  const m = String(localNow.getUTCMonth() + 1).padStart(2, '0');
  const d = String(localNow.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * "today minus N days" formatted YYYY-MM-DD in the caller's timezone.
 */
function localDateMinusDays(days, tz) {
  const offset = parseTzMinutes(tz);
  const localNowMs = Date.now() + offset * 60000;
  const past = new Date(localNowMs - days * 86400000);
  const y = past.getUTCFullYear();
  const m = String(past.getUTCMonth() + 1).padStart(2, '0');
  const d = String(past.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

module.exports = { parseTzMinutes, localDayWindow, localTodayString, localDateMinusDays };
