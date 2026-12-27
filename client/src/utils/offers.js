// Pure helpers for the offer popup (kept apart from React so they are easy to test).
// An offer is live when it is switched on and its end time has not passed.
export const isLive = (o, now = Date.now()) => o.active !== false && Date.parse(o.expiresAt) > now;
export const liveOffers = (offers = [], now = Date.now()) => offers.filter((o) => isLive(o, now));
// "2d 4h left", "3h 20m left", "12m left"
export function timeLeft(ms) {
  const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  if (m < 1) return 'less than a minute left';
  if (d >= 1) return `${d}d ${h}h left`;
  if (h >= 1) return `${h}h ${m % 60}m left`;
  return `${m}m left`;
}
// The end time as readable text, in the gym's own time zone when it is known
export function endText(iso, tz) {
  const opts = { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' };
  try { return new Date(iso).toLocaleString(undefined, tz ? { ...opts, timeZone: tz } : opts); } catch { return new Date(iso).toLocaleString(undefined, opts); }
}
// Remembers (for this visit only) that the visitor closed an offer. A new end date counts as a new offer.
export const seenKey = (o) => `offerpop:${o.id}:${o.expiresAt}`;
