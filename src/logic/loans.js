// Pure loan logic: validation of a new loan and "who" name suggestions.
// No browser APIs, so it runs under `node --test`.
import { isValidDateString } from "./dates.js";

/** Lower-case and strip accents, for case- and accent-insensitive comparison. */
export function normalizeText(text) {
  return String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Check the fields of a new loan. Returns { ok, errors, loan }, where `loan` holds the trimmed
 * values when ok. Error codes: who "required"; what "required"; loanDate "invalid" | "future".
 */
export function validateNewLoan({ who, what, loanDate }, today) {
  const errors = {};
  const cleanWho = String(who ?? "").trim();
  const cleanWhat = String(what ?? "").trim();
  if (!cleanWho) errors.who = "required";
  if (!cleanWhat) errors.what = "required";
  if (!isValidDateString(loanDate)) errors.loanDate = "invalid";
  else if (loanDate > today) errors.loanDate = "future";
  const ok = Object.keys(errors).length === 0;
  return { ok, errors, loan: ok ? { who: cleanWho, what: cleanWhat, loanDate } : null };
}

/**
 * Suggest names for the "who" field. `loans` must be in the order the storage module returns
 * them; a later position counts as a later insertion. Distinct names (case- and accent-
 * insensitive), prefix match, newest first (latest loanDate, ties: later position), at most `limit`.
 */
export function suggestNames(loans, prefix, limit = 5) {
  const wanted = normalizeText(String(prefix ?? "").trim());
  const best = new Map();
  loans.forEach((loan, index) => {
    const key = normalizeText(loan.who.trim());
    if (!key.startsWith(wanted)) return;
    const seen = best.get(key);
    if (!seen || loan.loanDate > seen.loanDate || (loan.loanDate === seen.loanDate && index > seen.index)) {
      best.set(key, { name: loan.who.trim(), loanDate: loan.loanDate, index });
    }
  });
  return [...best.values()]
    .sort((a, b) => (a.loanDate !== b.loanDate ? (a.loanDate < b.loanDate ? 1 : -1) : b.index - a.index))
    .slice(0, limit)
    .map((x) => x.name);
}
