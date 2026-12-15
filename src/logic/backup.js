// Pure export/import logic: the file format and its validation. No browser APIs, so it runs
// under `node --test`. File format: { version: 1, loans: [{ id, who, what, loanDate, returnedDate }] }.
import { isValidDateString } from "./dates.js";

export const EXPORT_VERSION = 1;

/** The export file text for these loans. Only the loan fields go in; meta (last export) never does. */
export function serializeExport(loans) {
  const rows = loans.map(({ id, who, what, loanDate, returnedDate }) => ({
    id,
    who,
    what,
    loanDate,
    returnedDate: returnedDate || "",
  }));
  return JSON.stringify({ version: EXPORT_VERSION, loans: rows }, null, 2);
}

function fail(code, index) {
  return index === undefined ? { ok: false, code } : { ok: false, code, index };
}

/**
 * Check an import file's text. `today` is the local date, YYYY-MM-DD.
 * Returns { ok: true, loans } (clean loan records, returnedDate always a string) or
 * { ok: false, code, index? } where `index` is the position of the first bad loan.
 * Codes: "not-json" | "bad-format" | "unknown-version" | "bad-loan" | "duplicate-id" |
 * "empty-who" | "empty-what" | "bad-loan-date" | "future-loan-date" | "bad-returned-date" |
 * "returned-before-loan".
 */
export function parseImport(text, today) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return fail("not-json");
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) return fail("bad-format");
  if (!("version" in data) || !Array.isArray(data.loans)) return fail("bad-format");
  if (data.version !== EXPORT_VERSION) return fail("unknown-version");

  const seen = new Set();
  const loans = [];
  for (let i = 0; i < data.loans.length; i++) {
    const row = data.loans[i];
    if (row === null || typeof row !== "object" || Array.isArray(row)) return fail("bad-loan", i);
    if (typeof row.id !== "string" || row.id === "") return fail("bad-loan", i);
    if (seen.has(row.id)) return fail("duplicate-id", i);
    seen.add(row.id);
    if (typeof row.who !== "string" || row.who.trim() === "") return fail("empty-who", i);
    if (typeof row.what !== "string" || row.what.trim() === "") return fail("empty-what", i);
    if (!isValidDateString(row.loanDate)) return fail("bad-loan-date", i);
    if (row.loanDate > today) return fail("future-loan-date", i);
    const returned = row.returnedDate ?? "";
    if (returned !== "") {
      if (!isValidDateString(returned)) return fail("bad-returned-date", i);
      if (returned < row.loanDate) return fail("returned-before-loan", i);
    }
    loans.push({ id: row.id, who: row.who, what: row.what, loanDate: row.loanDate, returnedDate: returned });
  }
  return { ok: true, loans };
}
