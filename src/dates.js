// The calendar date of an ISO timestamp, as written (no time zone shift).
// Anything that doesn't start with YYYY-MM-DD is returned whole; missing is blank.
export function dateOnly(timestamp) {
  if (timestamp === null || timestamp === undefined) return '';
  const text = String(timestamp);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
}
