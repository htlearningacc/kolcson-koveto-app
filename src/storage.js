// IndexedDB storage. Stores: "loans" (keyPath id) and "meta" (keyPath key).
// Loan = { id, who, what, loanDate, returnedDate }. Meta = { key, value }.

import { makeIdFactory } from "./logic/ids.js";

const DB_NAME = "lending-tracker";
const DB_VERSION = 1;

let dbPromise = null;

export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("loans")) db.createObjectStore("loans", { keyPath: "id" });
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
    req.onblocked = () => {
      dbPromise = null;
      reject(new Error("IndexedDB open was blocked by another tab"));
    };
  });
  return dbPromise;
}

function request(storeName, mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const result = fn(tx.objectStore(storeName));
        tx.oncomplete = () => resolve(result && "result" in result ? result.result : undefined);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
      }),
  );
}

// Ids sort in creation order, so listLoans() returns loans in insertion order.
export const newId = makeIdFactory(Date.now, () => crypto.randomUUID().slice(0, 8));

/** Add a loan. `id` is generated when missing. Returns the stored loan. */
export async function addLoan({ who, what, loanDate, returnedDate = "", id = newId() }) {
  const loan = { id, who, what, loanDate, returnedDate };
  await request("loans", "readwrite", (s) => s.add(loan));
  return loan;
}

/** All loans in key order; generated ids sort by creation time, so this is insertion order. */
export function listLoans() {
  return request("loans", "readonly", (s) => s.getAll());
}

/** Replace an existing loan record; rejects if the id does not exist. */
export async function updateLoan(loan) {
  const existing = await request("loans", "readonly", (s) => s.get(loan.id));
  if (!existing) throw new Error(`No loan with id ${loan.id}`);
  await request("loans", "readwrite", (s) => s.put(loan));
  return loan;
}

/**
 * Replace every loan with `loans` in ONE transaction: clear, then add each. If anything fails
 * (a duplicate id, a thrown error) the transaction aborts and the old loans stay untouched.
 */
export async function replaceAllLoans(loans) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("loans", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = (event) => reject(event.target.error || tx.error);
    tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
    try {
      const store = tx.objectStore("loans");
      store.clear();
      for (const loan of loans) store.add(loan);
    } catch (err) {
      try {
        tx.abort();
      } catch {
        // already finished or aborted; the rejection below still reports the cause
      }
      reject(err);
    }
  });
}

export function getMeta(key) {
  return request("meta", "readonly", (s) => s.get(key)).then((row) => (row ? row.value : undefined));
}

export function setMeta(key, value) {
  return request("meta", "readwrite", (s) => s.put({ key, value }));
}
