import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { sections, labels } from './sections.js';
import Login from './Login.jsx';
import SetPassword from './SetPassword.jsx';
import SectionEditor from './SectionEditor.jsx';
import GalleryManager from './GalleryManager.jsx';
import StaffManager from './StaffManager.jsx';
import PublishBar from './PublishBar.jsx';
import ActivityLog from './ActivityLog.jsx';
import HoursEditor from './HoursEditor.jsx';
import './admin.css';

function Panel() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = logged out
  const [data, setData] = useState({});        // current content from the database (GET /api/content)
  const [tab, setTab] = useState('brand');
  const [tick, setTick] = useState(0);         // goes up after every save so PublishBar refreshes
  const start = () => api('/auth/me').then((d) => { setUser(d.user); return api('/content').then(setData); }).catch(() => setUser(null));
  const reload = () => { setTick((n) => n + 1); return start(); };
  useEffect(() => {
    document.title = 'Admin';
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); // keep out of Google
    start();
  }, []);
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); setUser(null); };
  if (user === undefined) return <p className="adm">Loading... the server may take up to a minute to wake up.</p>;
  if (!user) return <Login onLogin={start} />;
  return (
    <div className="adm">
      <header><b>Admin</b><span>{user.email} ({user.role})</span><button onClick={logout}>Log out</button></header>
      <PublishBar refreshKey={tick} />
      <nav>{[...Object.keys(sections), 'gallery', 'team', ...(user.role === 'admin' ? ['log'] : [])].map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{labels[t]}</button>)}</nav>
      <main>
        {tab === 'schedule' && <HoursEditor value={data.schedule} onSaved={(v) => { setData({ ...data, schedule: v }); setTick((n) => n + 1); }} />}
        {tab !== 'schedule' && sections[tab] && <SectionEditor key={tab} name={tab} cfg={sections[tab]} value={data[tab]} onSaved={(v) => { setData({ ...data, [tab]: v }); setTick((n) => n + 1); }} />}
        {tab === 'gallery' && <GalleryManager images={data.gallery || []} reload={reload} />}
        {tab === 'team' && <StaffManager me={user} reload={start} />}
        {tab === 'log' && user.role === 'admin' && <ActivityLog />}
      </main>
    </div>
  );
}
export default function Admin() { return location.pathname.includes('set-password') ? <SetPassword /> : <Panel />; }
