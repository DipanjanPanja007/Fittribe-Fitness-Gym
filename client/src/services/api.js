const BASE = import.meta.env.VITE_API_URL || '/api';
const WAKING = 'The server is waking up. Please try again after a minute or two.';

async function call(path, o = {}) {
  let r;
  try {
    r = await fetch(BASE + path, { method: o.method || 'GET', credentials: 'include', headers: { 'content-type': 'application/json', 'X-Requested-With': 'gym' }, body: o.body ? JSON.stringify(o.body) : undefined });
  } catch { // no reply at all
    throw new Error('Could not reach the server. Check your internet and try again after a minute or two.');
  }
  const d = await r.json().catch(() => null); // our API always answers in JSON; null = the host answered instead
  if (r.ok && d) return d;
  let msg = WAKING;
  if (d?.error) msg = d.error + (d.fields?.length ? ` (${d.fields.join(', ')})` : '');       // a real message from our API
  else if (r.status === 429 && r.headers.has('ratelimit-limit')) msg = 'Too many tries. Please wait 15 minutes.'; // our own limit
  throw Object.assign(new Error(msg), { status: r.status });
}


let renewing = null; // the renewal in progress, shared by all requests

export async function api(path, o) {
  try { return await call(path, o); }
  catch (e) {
    if (e.status !== 401 || path.startsWith('/auth/')) throw e;
    // pass expired: renew only once, even if several requests fail together
    renewing ||= call('/auth/refresh', { method: 'POST' }).finally(() => { renewing = null; });
    await renewing;
    return call(path, o); // repeat the original request
  }
}
