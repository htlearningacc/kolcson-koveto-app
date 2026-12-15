// Loan ids that sort in creation order, so the order IndexedDB returns records (by key) is the
// insertion order. Pure: time and randomness are passed in, so it runs under `node --test`.

/**
 * Returns a function that makes ids of the form `<time base-36, 9 chars>-<random>`.
 * The time part never goes backwards or repeats within one factory, even in the same millisecond
 * or if the clock steps back.
 */
export function makeIdFactory(now, random) {
  let last = 0;
  return function newId() {
    last = Math.max(now(), last + 1);
    return `${last.toString(36).padStart(9, "0")}-${random()}`;
  };
}
