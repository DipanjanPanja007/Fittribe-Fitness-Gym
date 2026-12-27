import { useState } from 'react';
import { api } from '../../services/api.js';
export default function SetPassword() {
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);
  const token = new URLSearchParams(location.search).get('token') || '';
  const submit = async (e) => {
    e.preventDefault();
    try { await api('/auth/set-password', { method: 'POST', body: { token, password } }); setDone(true); } catch (x) { setMsg(x.message); }
  };
  if (done) return <div className="adm box"><h1>Password set</h1><a href="/admin">Go to login</a></div>;
  return (
    <form className="adm box" onSubmit={submit}>
      <h1>Set your password</h1>
      <label>New password (10+ characters)<input type="password" required minLength="10" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label>
      <button className="primary">Save password</button><p className="msg">{msg}</p>
    </form>
  );
}
