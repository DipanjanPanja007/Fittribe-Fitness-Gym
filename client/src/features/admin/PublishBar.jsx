import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
// Shows what visitors see right now (version + time) and lets the admin publish again.
export default function PublishBar({ refreshKey }) {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const load = () => api('/publish/status').then(setS).catch(() => {});
  useEffect(() => { load(); }, [refreshKey]); // reloads after every save
  const publishNow = async () => {
    setMsg('Publishing...');
    try { const r = await api('/publish', { method: 'POST' }); setMsg(`Published version ${r.version}.`); } catch (e) { setMsg(e.message); }
    load();
  };
  if (!s) return null;
  return (
    <div className={`pubbar ${s.dirty ? 'warn' : ''}`}>
      <span className="grow">{s.dirty ? `Not published yet: ${s.lastError || 'upload failed'}` : `Live for visitors: version ${s.version}${s.publishedAt ? `, ${new Date(s.publishedAt).toLocaleString()}` : ''}`}</span>
      <button onClick={publishNow}>Publish now</button>
      {msg && <span>{msg}</span>}
    </div>
  );
}
