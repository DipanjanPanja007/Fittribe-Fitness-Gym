const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const fmt = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
// The opening periods of one day, for example morning and evening
const periods = (d) => (!d || d.closed ? [] : [[d.open, d.close], [d.open2, d.close2]].filter(([a, b]) => a && b));
// Open/closed right now, in the gym's own timezone (not the visitor's).
export function openStatus(schedule = [], tz = 'Asia/Kolkata', now = new Date()) {
  if (!schedule.length) return null;
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  const today = DAYS.indexOf(get('weekday').slice(0, 3).toLowerCase());
  const cur = Number(get('hour')) * 60 + Number(get('minute'));
  const map = Object.fromEntries(schedule.map((s) => [s.day.slice(0, 3).toLowerCase(), s]));
  for (let i = 0; i < 7; i++) {
    const d = map[DAYS[(today + i) % 7]];
    for (const [a, b] of periods(d)) {
      if (i === 0 && cur >= mins(a) && cur < mins(b)) return { open: true, text: `Open now · closes ${fmt(b)}` };
      if (i > 0 || cur < mins(a)) return { open: false, text: `Closed · opens ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : d.day} ${fmt(a)}` };
    }
  }
  return { open: false, text: 'Closed' };
}
// Mon, Tue, Wed with the same hours become "Mon to Wed".
export function groupHours(schedule = []) {
  const out = [];
  for (const s of schedule) {
    const text = periods(s).map(([a, b]) => `${fmt(a)} – ${fmt(b)}`).join(', ') || 'Closed';
    const last = out[out.length - 1];
    if (last && last.text === text) last.to = s.day; else out.push({ from: s.day, to: s.day, text });
  }
  return out.map((g) => ({ label: g.from === g.to ? g.from : `${g.from} to ${g.to}`, text: g.text }));
}
