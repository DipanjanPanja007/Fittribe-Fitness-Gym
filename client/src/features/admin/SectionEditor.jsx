import { useState } from 'react';
import { api } from '../../services/api.js';
import PhotoField from './PhotoField.jsx';
import { toLocalInput, fromLocalInput, inDays } from '../../utils/datetime.js';

// A new empty item for the "+ Add" button. A field may carry its own starting value as a 4th entry (for example true).
const initial = ([, , kind, start]) => (kind === 'bool' ? start ?? false : kind === 'csv' ? [] : kind === 'datetime' ? inDays(7) : '');
const blank = (cfg) => Object.fromEntries([...(cfg.id ? [['id', crypto.randomUUID().slice(0, 8)]] : []), ...cfg.fields.map((f) => [f[0], initial(f)])]);

// Keeps only the fields the server accepts and converts them to the right type (numbers, lists, text, dates)
function clean(cfg, item) {
  const o = cfg.id ? { id: item.id } : {};
  for (const [k, , kind] of cfg.fields) {
    const v = item[k];
    if (kind === 'photo') { if (v) o[k] = v; continue; }         // photoId is sent only when a photo exists
    if (kind === 'datetime') { o[k] = fromLocalInput(v); continue; } // the input's local time becomes a universal ISO time
    o[k] = kind === 'number' ? Number(v) : kind === 'bool' ? !!v : kind === 'csv' ? (Array.isArray(v) ? v : String(v ?? '').split(',').map((s) => s.trim()).filter(Boolean)) : String(v ?? '').trim();
  }
  return o;
}

function Field({ f: [, label, kind], v, on }) {
  if (kind === 'bool') return <label className="chk"><input type="checkbox" checked={!!v} onChange={(e) => on(e.target.checked)} />{label}</label>;
  if (kind === 'datetime') return <label>{label}<input type="datetime-local" value={toLocalInput(v)} onChange={(e) => on(e.target.value)} /></label>;
  const p = { value: Array.isArray(v) ? v.join(', ') : v ?? '', onChange: (e) => on(e.target.value) };
  return <label>{label}{kind === 'area' ? <textarea rows="3" {...p} /> : <input type={kind === 'number' ? 'number' : kind === 'time' ? 'time' : 'text'} step="any" {...p} />}</label>;
}

// List features (plans, trainers, FAQ...) have their own endpoint: PUT /api/<n> with { items }.
// Single-value sections (brand, contact, offer...) are saved with PUT /api/settings/<n> with { value }.
const isList = (cfg) => cfg.type === 'list' && !cfg.setting;

export default function SectionEditor({ name, cfg, value, onSaved }) {
  const [d, setD] = useState(value ?? (cfg.type === 'list' ? [] : cfg.type === 'text' ? '' : blank(cfg)));
  const [msg, setMsg] = useState('');
  // Functional updates, so edits made while a photo uploads are not lost
  const setItem = (i, k, v) => setD((cur) => cur.map((it, n) => (n === i ? { ...it, [k]: v } : it)));
  const patchItem = (i, p) => setD((cur) => cur.map((it, n) => (n === i ? { ...it, ...p } : it)));

  const save = async () => {
    setMsg('Saving...');
    try {
      const v = cfg.type === 'list' ? d.map((i) => clean(cfg, i)) : cfg.type === 'text' ? d.trim() : clean(cfg, d);
      const res = isList(cfg)
        ? await api(`/${name}`, { method: 'PUT', body: { items: v } })
        : await api(`/settings/${name}`, { method: 'PUT', body: { value: v } });
      const saved = res.items ?? v; // for lists the server sends back the saved items (with ids and photo links)
      if (isList(cfg)) setD(saved);
      onSaved(saved);
      // saved = stored in MongoDB. published = content.json updated for visitors.
      setMsg(res.published ? `Saved and published (version ${res.version}). Visitors see it within a minute or two.` : res.warning);
    } catch (e) { setMsg(e.message); }
  };

  return (
    <div>
      {cfg.note && <p className="hint">{cfg.note}</p>}
      {cfg.type === 'text' && <label>Text<input value={d} onChange={(e) => setD(e.target.value)} /></label>}
      {cfg.type === 'object' && cfg.fields.map((f) => <Field key={f[0]} f={f} v={d[f[0]]} on={(v) => setD({ ...d, [f[0]]: v })} />)}
      {cfg.type === 'list' && <>
        {d.map((it, i) => (
          <fieldset key={it.id ?? i}>
            {cfg.fields.map((f) => (f[2] === 'photo' ? <PhotoField key={f[0]} item={it} onPatch={(p) => patchItem(i, p)} /> : <Field key={f[0]} f={f} v={it[f[0]]} on={(v) => setItem(i, f[0], v)} />))}
            <button className="danger" onClick={() => setD(d.filter((_, n) => n !== i))}>Remove</button>
          </fieldset>
        ))}
        <button disabled={d.length >= cfg.max} onClick={() => setD([...d, blank(cfg)])}>+ Add</button>
      </>}
      <p><button className="primary" onClick={save}>Save changes</button> <span className="msg">{msg}</span></p>
    </div>
  );
}
