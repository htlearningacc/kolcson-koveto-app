// Export and import of all loans (browser side). The file format and validation are in logic/backup.js.
import { serializeExport, parseImport } from "./logic/backup.js";
import { listLoans, replaceAllLoans, setMeta } from "./storage.js";

/** The export file text with all loans (open and returned). Stores `today` as the last-export date. */
export async function exportBackup(today) {
  const text = serializeExport(await listLoans());
  await setMeta("lastExportDate", today);
  return text;
}

/**
 * Validate `text` and, only if valid, replace all loans with its loans in one transaction.
 * Returns { ok: true, count } or { ok: false, code, index? }; existing data is unchanged on failure.
 * Storage errors are thrown. The last-export date is not touched.
 */
export async function importBackup(text, today) {
  const parsed = parseImport(text, today);
  if (!parsed.ok) return parsed;
  await replaceAllLoans(parsed.loans);
  return { ok: true, count: parsed.loans.length };
}
