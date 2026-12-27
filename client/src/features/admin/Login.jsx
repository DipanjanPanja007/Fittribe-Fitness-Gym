import { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api.js';
const GID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const TITLE = { admin: 'Admin login', staff: 'Staff login' };

// Login screen for the admin panel.
//   Step 1: choose "Admin login" or "Staff login".
//   Step 2: email (the username) + password, or the Google button. The server also checks that the account really has
//           the chosen role, so choosing the wrong door never gives extra rights.
//   Forgot password (admin and staff alike): email -> code sent to that email -> code checked -> new password typed twice -> Confirm.
export default function Login({ onLogin }) {
  const [role, setRole] = useState('');      // '' = still choosing, then 'admin' or 'staff'
  const [mode, setMode] = useState('login'); // login | forgot (email) | code | reset (new password)
  const [f, setF] = useState({ email: '', password: '', code: '', confirm: '', token: '' });
  const [msg, setMsg] = useState('');
  const gref = useRef(null);
  const roleRef = useRef(role);
  roleRef.current = role;                    // the Google callback always reads the latest choice
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const post = (p, body) => api(p, { method: 'POST', body });
  const run = (fn) => async (e) => { e.preventDefault(); setMsg(''); try { await fn(); } catch (x) { setMsg(x.message); } };
  const go = (m, text = '') => { setMode(m); setMsg(text); };

  // Google button: drawn only on the login form, after a role was chosen
  useEffect(() => {
    if (!GID || mode !== 'login' || !role) return undefined;
    const draw = () => {
      window.google.accounts.id.initialize({
        client_id: GID,
        callback: (r) => post('/auth/google', { credential: r.credential, as: roleRef.current }).then(onLogin).catch((x) => setMsg(x.message)),
      });
      window.google.accounts.id.renderButton(gref.current, { theme: 'filled_black', size: 'large' });
    };
    if (window.google?.accounts?.id) { draw(); return undefined; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = draw;
    document.body.appendChild(s);
    return () => s.remove();
  }, [mode, role]);

  const sendCode = () => post('/auth/forgot', { email: f.email }); // always answers the same, so it never reveals which emails exist
  const submit = {
    login: run(async () => { await post('/auth/login', { email: f.email, password: f.password, as: role }); onLogin(); }),
    forgot: run(async () => { await sendCode(); go('code', 'If that email has an account, a 6-digit code was sent to it. It is valid for 10 minutes.'); }),
    code: run(async () => { // the server checks the code before any password box is shown
      const { token } = await post('/auth/verify-code', { email: f.email, code: f.code });
      setF({ ...f, token, code: '', password: '', confirm: '' });
      go('reset', 'Code accepted. Choose a new password.');
    }),
    reset: run(async () => {
      if (f.password !== f.confirm) throw new Error('The two passwords do not match.');
      await post('/auth/reset', { token: f.token, password: f.password });
      setF({ ...f, password: '', confirm: '', token: '' });
      go('login', 'Password changed. Please log in with the new password.');
    }),
  }[mode];
  const resend = run(async () => { await sendCode(); setMsg('If that email has an account, a new code was sent. You can ask again after 1 minute.'); });

  if (!role && mode === 'login') {
    return (
      <div className="adm box">
        <h1>Login</h1>
        <p className="note">Choose how you log in.</p>
        <button className="primary big" onClick={() => setRole('admin')}>Admin login</button>
        <button className="big" onClick={() => setRole('staff')}>Staff login</button>
        <a className="back" href="/">← Back to website</a>
      </div>
    );
  }
  return (
    <form className="adm box" onSubmit={submit}>
      <h1>{mode === 'login' ? TITLE[role] : 'Reset password'}</h1>
      {mode === 'login' && <button type="button" className="link" onClick={() => { setRole(''); setMsg(''); }}>← Choose Admin or Staff</button>}
      {(mode === 'login' || mode === 'forgot') && <label>Email (your username)<input type="email" required value={f.email} onChange={set('email')} autoComplete="username" /></label>}
      {mode === 'code' && <label>6-digit code from the email<input required value={f.code} onChange={set('code')} inputMode="numeric" maxLength="6" /></label>}
      {(mode === 'login' || mode === 'reset') && <label>{mode === 'reset' ? 'New password (10+ characters)' : 'Password'}<input type="password" required minLength={mode === 'reset' ? 10 : 1} value={f.password} onChange={set('password')} autoComplete={mode === 'reset' ? 'new-password' : 'current-password'} /></label>}
      {mode === 'reset' && <label>Retype new password<input type="password" required minLength="10" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" /></label>}
      <button className="primary">{{ login: 'Log in', forgot: 'Send code', code: 'Verify code', reset: 'Confirm' }[mode]}</button>
      {mode === 'login' && <button type="button" className="link" onClick={() => go('forgot')}>Forgot password?</button>}
      {mode === 'code' && <button type="button" className="link" onClick={resend}>Send a new code</button>}
      {mode !== 'login' && <button type="button" className="link" onClick={() => go('login')}>← Back to login</button>}
      {GID && mode === 'login' && <div ref={gref} />}
      <p className="msg">{msg}</p>
    </form>
  );
}
