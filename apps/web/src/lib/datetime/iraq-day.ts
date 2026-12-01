/**
 * Iraq (Asia/Baghdad) calendar-day helpers — no heavy date library.
 */

const IRAQ_TZ = "Asia/Baghdad";

/** YYYY-MM-DD in Iraq timezone. */
export function getIraqCalendarDayKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IRAQ_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isSameIraqDay(
  isoTimestamp: string,
  relativeTo: Date = new Date(),
): boolean {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return false;
  return getIraqCalendarDayKey(parsed) === getIraqCalendarDayKey(relativeTo);
}

/** Compact time for admin lists, Iraq timezone. */
export function formatIraqDateTime(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-IQ", {
    timeZone: IRAQ_TZ,
    dateStyle: "short",
    timeStyle: "short",
  }).format(parsed);
}

/** "15 كانون الأول" style day + month for customer copy, Iraq timezone. */
export function formatIraqDayMonth(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("ar-IQ", {
    timeZone: IRAQ_TZ,
    day: "numeric",
    month: "long",
  }).format(parsed);
}

/** ISO → value for <input type="datetime-local"> shown in Iraq time. */
export function isoToIraqLocalInput(isoTimestamp?: string | null): string {
  if (!isoTimestamp) return "";
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IRAQ_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsed);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** <input type="datetime-local"> value read as Iraq time (UTC+3, no DST) → ISO. */
export function iraqLocalInputToIso(value: string): string | null {
  if (!value) return null;
  const parsed = new Date(`${value}:00+03:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}
