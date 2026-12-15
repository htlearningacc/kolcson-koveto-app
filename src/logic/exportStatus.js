// Pure last-export indicator logic. No browser APIs, so it runs under `node --test`.
import { isValidDateString } from "./dates.js";
import { daysBetween } from "./elapsed.js";

/** A last export older than this many days is highlighted (30 days old is still fine). */
export const STALE_AFTER_DAYS = 30;

/**
 * What the first screen header shows about the last export.
 * Returns { date, highlighted }: `date` is the YYYY-MM-DD of the last export or null for "never".
 * - never exported: highlighted only when at least one loan exists;
 * - exported: highlighted when it was more than STALE_AFTER_DAYS days ago.
 * A missing or unreadable stored date counts as "never". A date in the future (clock set back)
 * counts as 0 days ago.
 */
export function exportStatus({ lastExportDate, loanCount, today }) {
  if (!isValidDateString(lastExportDate)) {
    return { date: null, highlighted: loanCount > 0 };
  }
  return { date: lastExportDate, highlighted: daysBetween(lastExportDate, today) > STALE_AFTER_DAYS };
}
