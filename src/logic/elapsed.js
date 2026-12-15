// Pure elapsed-time logic. No browser APIs, so it runs under `node --test`.
import { isValidDateString } from "./dates.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DAYS_PER_MONTH = 30.4375;

function dayNumber(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / MS_PER_DAY;
}

/** Whole calendar days from `loanDate` to `today` (both YYYY-MM-DD); never negative. */
export function daysBetween(loanDate, today) {
  if (!isValidDateString(loanDate) || !isValidDateString(today)) {
    throw new Error(`Invalid date: ${loanDate} / ${today}`);
  }
  return Math.max(0, dayNumber(today) - dayNumber(loanDate));
}

/**
 * Elapsed time in plain units: under 14 days -> days, under 63 days -> weeks,
 * otherwise months (always 2 or more). Returns { unit: "day" | "week" | "month", count }.
 */
export function elapsedParts(loanDate, today) {
  const days = daysBetween(loanDate, today);
  if (days < 14) return { unit: "day", count: days };
  if (days < 63) return { unit: "week", count: Math.floor(days / 7) };
  return { unit: "month", count: Math.floor(days / DAYS_PER_MONTH) };
}

/** Open loans (no returnedDate), oldest loanDate first; equal dates keep their input order. */
export function sortOpenLoans(loans) {
  return loans
    .filter((loan) => !loan.returnedDate)
    .map((loan, index) => ({ loan, index }))
    .sort((a, b) => (a.loan.loanDate < b.loan.loanDate ? -1 : a.loan.loanDate > b.loan.loanDate ? 1 : a.index - b.index))
    .map((x) => x.loan);
}
