/**
 * Formats an ISO timestamp into a readable local date and time string.
 */
export function formatEventDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Returns true if the event start timestamp is at or before the current time.
 */
export function hasEventStarted(startsAtIso: string, now = Date.now()): boolean {
  const timestamp = Date.parse(startsAtIso);
  return !Number.isNaN(timestamp) && timestamp <= now;
}
