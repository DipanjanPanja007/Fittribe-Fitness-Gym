import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

const ACTION = { created: 'Added', updated: 'Changed', deleted: 'Deleted', published: 'Published', invited: 'Invited', added: 'Added to team', removed: 'Removed', resigned: 'Resigned' };
const AREA = (a) => String(a || '').replace('settings:', 'Settings: ');

// Activity log: who changed what and when, newest first. Shown to admins only (the server checks this too).
// It comes from MongoDB through /api/activity, never from the public content.json. Entries are kept for about 3 months.
export default function ActivityLog() {
  const [f, setF] = useState({ by: '', area: '', from: '', to: '' }); // filters
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  // Loads again whenever a filter or the page changes
  useEffect(() => {
    const q = new URLSearchParams({ page, limit: 30 });
    if (f.by) q.set('by', f.by);
    if (f.area) q.set('area', f.area);
    if (f.from) q.set('from', new Date(`${f.from}T00:00:00`).toISOString());
    if (f.to) q.set('to', new Date(`${f.to}T23:59:59.999`).toISOString());
    api(`/activity?${q}`).then((d) => { setData(d); setErr(''); }).catch((e) => setErr(e.message));
  }, [f, page]);

  const change = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  return (
    <div className="log">
      <p className="hint">Who changed what, newest first. Entries older than about 3 months are removed automatically. Only admins can see this page.</p>
      <div className="log-filters">
        <label>Person<select value={f.by} onChange={change('by')}><option value="">Everyone</option>{data?.people.map((p) => <option key={p}>{p}</option>)}</select></label>
        <label>Where<select value={f.area} onChange={change('area')}><option value="">Everywhere</option>{data?.areas.map((a) => <option key={a} value={a}>{AREA(a)}</option>)}</select></label>
        <label>From<input type="date" value={f.from} onChange={change('from')} /></label>
        <label>To<input type="date" value={f.to} onChange={change('to')} /></label>
      </div>
      {err && <p className="msg">{err}</p>}
      {data && !data.items.length && <p>No activity found.</p>}
      {data?.items.map((e) => (
        <article key={e._id} className="log-item">
          <header><b>{ACTION[e.action] || e.action}</b><span>{AREA(e.area)}</span><time>{new Date(e.at).toLocaleString()}</time></header>
          <p>{e.summary}</p>
          <small>by {e.by} ({e.role})</small>
          {e.changes?.length > 0 && (
            <ul>{e.changes.map((c, i) => (
              <li key={i}><b>{c.field}</b>: {c.from ? <del>{c.from}</del> : <i>(empty)</i>} → {c.to ? <ins>{c.to}</ins> : <i>(empty)</i>}</li>
            ))}</ul>
          )}
        </article>
      ))}
      {data && (
        <p className="log-pager">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>← Newer</button>
          Page {data.page} of {data.pages} ({data.total} entries)
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Older →</button>
        </p>
      )}
    </div>
  );
}
