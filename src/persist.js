// Persistent-storage request, made once on the first launch only.
// The browser calls are passed in, so this runs under `node --test` as well.

const FLAG = "persistentStorageRequested";

/**
 * If the Meta flag is not set, ask the browser for persistent storage once and set the flag.
 * A refusal, a missing API or a failing request never throws; the flag is set anyway, so the
 * request is not repeated. Returns "skipped" (flag already set), "granted", "refused" or "error".
 * Storage errors on the flag itself are thrown to the caller.
 */
export async function requestPersistentOnce({ getMeta, setMeta, persist }) {
  if (await getMeta(FLAG)) return "skipped";
  let result = "refused";
  try {
    if (typeof persist !== "function") throw new Error("Persistent storage is not supported");
    result = (await persist()) ? "granted" : "refused";
  } catch (err) {
    console.warn("Persistent storage request failed", err);
    result = "error";
  }
  await setMeta(FLAG, true);
  return result;
}
