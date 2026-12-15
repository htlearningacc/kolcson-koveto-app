// Pure logic for returning and restoring loans. No browser APIs, so it runs under `node --test`.
import { isValidDateString } from "./dates.js";

/** The loan marked as returned on `today` (YYYY-MM-DD). Throws if `today` is invalid or before the loan date. */
export function markReturned(loan, today) {
  if (!isValidDateString(today)) throw new Error(`Invalid return date: ${today}`);
  if (today < loan.loanDate) throw new Error(`Return date ${today} is before loan date ${loan.loanDate}`);
  return { ...loan, returnedDate: today };
}

/** The loan back among the open ones; the original loan date is kept. */
export function restoreLoan(loan) {
  return { ...loan, returnedDate: "" };
}

/**
 * Returned loans, newest return first. Equal return dates: the loan that comes later in the
 * input (the storage module's insertion order) is listed first. Does not mutate the input.
 */
export function sortReturnedLoans(loans) {
  return loans
    .filter((loan) => loan.returnedDate)
    .map((loan, index) => ({ loan, index }))
    .sort((a, b) =>
      a.loan.returnedDate > b.loan.returnedDate ? -1 : a.loan.returnedDate < b.loan.returnedDate ? 1 : b.index - a.index,
    )
    .map((x) => x.loan);
}
