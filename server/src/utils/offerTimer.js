// How long to wait before checking offers again. Pure, so it can be tested without a database.
export const MAX_WAIT = 2 ** 31 - 1; // the longest delay a JavaScript timer accepts (about 24 days)
export function nextDelay(expiresAt, now = Date.now()) {
  const wait = new Date(expiresAt).getTime() - now;
  if (Number.isNaN(wait)) return 60_000;
  if (wait <= 0) return 30_000;               // already ended but still stored: retry in 30 seconds instead of looping fast
  return Math.min(wait + 500, MAX_WAIT);      // half a second after the end time
}
