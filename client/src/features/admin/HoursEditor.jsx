import { useState } from 'react';
import { api } from '../../services/api.js';
import { groupHours } from '../../utils/schedule.js';
// Flow: tick days -> type times (or day off) -> Apply -> Save changes
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMPTY = { open: '', close: '', open2: '', close2: '', closed: false };
const TIMES = [['open', 'Opens'], ['close', 'Closes'], ['open2', 'Reopens (optional)'], ['close2', 'Closes again']];

export default function HoursEditor({ value, onSaved }) {
  const [rows, setRows] = useState(() => DAYS.map((day) => ({ ...EMPTY, ...value?.find((v) => v.day.slice(0, 3) === day), day })));
  const [picked, setPicked] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const toggle = (d) => setPicked(picked.includes(d) ? picked.filter((x) => x !== d) : [...picked, d]);
  const reset = () => { setForm(EMPTY); setPicked([]); }; // empty the boxes and ticks
  const apply = () => { reset(); setRows(rows.map((r) => (picked.includes(r.day) ? { ...r, ...form } : r))); setMsg('Applied. Now click Save changes.'); };
  const save = async () => {
    const v = rows.filter((r) => r.closed || (r.open && r.close)); // days never filled are left out
    try {
      const res = await api('/settings/schedule', { method: 'PUT', body: { value: v } });
      onSaved(v); reset(); setMsg(res.published ? 'Saved and published.' : res.warning);
    } catch (e) { setMsg(e.message); }
  };
  return (
    <div>
      <label className="chk"><input type="checkbox" checked={picked.length === 7} onChange={(e) => setPicked(e.target.checked ? DAYS : [])} />Select all</label>
      <div className="days">{DAYS.map((d) => <label key={d} className="chk"><input type="checkbox" checked={picked.includes(d)} onChange={() => toggle(d)} />{d}</label>)}</div>
      <label className="chk"><input type="checkbox" checked={form.closed} onChange={(e) => setForm({ ...form, closed: e.target.checked })} />Day off</label>
      {!form.closed && <div className="times">{TIMES.map(([k, name]) => <label key={k}>{name}<input type="time" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>)}</div>}
      <button onClick={apply} disabled={!picked.length}>Apply to ticked days</button>
      <ul className="hours">{rows.map((r) => <li key={r.day}><b>{r.day}</b><span>{r.closed || r.open ? groupHours([r])[0].text : 'not set'}</span></li>)}</ul>
      <p><button className="primary" onClick={save}>Save changes</button> <span className="msg">{msg}</span></p>
    </div>
  );
}