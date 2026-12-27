// Small helpers that turn "before" and "after" values into a readable list of changes (used by the activity log).
// Technical or computed fields (ids, order, picture links) are not listed as changes.
const SKIP = new Set(['_id', '__v', 'id', 'order', 'photo', 'thumb', 'full', 'url', 'createdAt', 'updatedAt']);
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
// Any value as short readable text (long text is cut so one log line stays small)
export const clip = (v, n = 300) => {
  const s = v === undefined || v === null ? ''
    : v instanceof Date ? v.toISOString()
    : Array.isArray(v) ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(', ')
    : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return s.length > n ? `${s.slice(0, n)}…` : s;
};
// Field-by-field changes between two plain objects: [{ field, from, to }]
export function diffFields(before = {}, after = {}) {
  const out = [];
  for (const k of new Set([...Object.keys(before || {}), ...Object.keys(after || {})])) {
    if (SKIP.has(k)) continue;
    const a = clip(before?.[k]), b = clip(after?.[k]);
    if (a !== b) out.push({ field: k, from: a, to: b });
  }
  return out;
}
// Changes of one single-value section: objects are compared field by field, anything else as one value
export function diffValue(key, before, after) {
  if (isObj(before) && isObj(after)) return diffFields(before, after);
  const a = clip(before), b = clip(after);
  return a === b ? [] : [{ field: key, from: a, to: b }];
}
// A short human name for an item, used in log lines
export const labelOf = (item = {}) => String(item.title || item.name || item.q || item.className || item.day || item.text || item.id || '').slice(0, 80);
