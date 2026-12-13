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
 * Formats an ISO timestamp into uppercase stub date text (e.g., "DEC 18, 2026").
 */
export function formatPassDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return date
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();
}

/**
 * Formats an ISO timestamp into short local time text (e.g., "5:55 pm").
 */
export function formatPassTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Returns true if the event start timestamp is at or before the current time.
 */
export function hasEventStarted(startsAtIso: string, now = Date.now()): boolean {
  const timestamp = Date.parse(startsAtIso);
  return !Number.isNaN(timestamp) && timestamp <= now;
}
