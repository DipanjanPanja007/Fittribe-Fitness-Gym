import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
export default function StaffManager({ me, reload }) {
  const [list, setList] = useState([]);
  const [role, setRole] = useState(null); // 'admin' or 'staff' while the add form is open
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const isAdmin = me.role === 'admin';
  const load = () => isAdmin && api('/staff').then((d) => setList(d.staff)).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const act = (fn, ok = '') => async () => { setMsg(''); try { await fn(); setMsg(ok); await load(); } catch (e) { setMsg(e.message); } };
  const call = (p, method, body) => api(`/staff${p}`, { method, body });
  const close = () => { setRole(null); setSent(false); setEmail(''); setCode(''); };
  if (!isAdmin) return <p>Only admins can manage the team.</p>;
  const row = (u) => (
    <tr key={u._id}><td>{u.email}</td><td>{u.status}</td>
      <td>{u.email === me.email
        ? <button className="danger" onClick={() => confirm('Remove yourself from the team?') && act(async () => { await call(`/${u._id}`, 'DELETE'); reload(); })()}>Remove myself</button>
        : <>
          <button onClick={act(() => call(`/${u._id}`, 'PATCH', { role: u.role === 'admin' ? 'staff' : 'admin' }))}>Make {u.role === 'admin' ? 'staff' : 'admin'}</button>
          <button onClick={act(() => call(`/${u._id}`, 'PATCH', { status: u.status === 'active' ? 'disabled' : 'active' }))}>{u.status === 'active' ? 'Disable' : 'Enable'}</button>
          <button className="danger" onClick={() => confirm(`Remove ${u.email}?`) && act(() => call(`/${u._id}`, 'DELETE'))()}>Remove</button></>}</td></tr>
  );
  const group = (r, title) => { const rows = list.filter((u) => u.role === r); return <><h3>{title} ({rows.length})</h3><table><tbody>{rows.map(row)}</tbody></table></>; };
  return (
    <div>
      <p><button className="primary" onClick={() => setRole('admin')}>+ Add admin</button> <button className="primary" onClick={() => setRole('staff')}>+ Add staff</button></p>
      {role && (
        <fieldset>
          <b>Add {role}</b>
          <label>Email<input type="email" value={email} disabled={sent} onChange={(e) => setEmail(e.target.value)} /></label>
          {!sent
            ? <button className="primary" onClick={act(async () => { await call('/invite', 'POST', { email, role }); setSent(true); }, 'Code sent to that email. Enter it below.')}>Send verification code</button>
            : <><label>6-digit code from that email<input value={code} maxLength="6" inputMode="numeric" onChange={(e) => setCode(e.target.value)} /></label>
              <button className="primary" onClick={act(async () => { await call('/verify', 'POST', { email, code }); close(); }, `${role} added. A set-password link was emailed to them. They can also use Google login.`)}>Verify and add</button></>}
          {' '}<button onClick={close}>Cancel</button>
        </fieldset>
      )}
      <p className="msg">{msg}</p>
      {group('admin', 'Admins')}
      {group('staff', 'Staff')}
      <p><button className="danger" onClick={() => confirm('Resign as admin? You will become staff.') && act(async () => { await call('/resign', 'POST'); reload(); })()}>Resign as admin</button> <small>(the last admin cannot resign)</small></p>
    </div>
  );
}
