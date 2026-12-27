const BASE = import.meta.env.VITE_API_URL || '/api';
async function call(path, o = {}) {
  const r = await fetch(BASE + path, { method: o.method || 'GET', credentials: 'include', headers: { 'content-type': 'application/json', 'X-Requested-With': 'gym' }, body: o.body ? JSON.stringify(o.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((d.error || 'Request failed') + (d.fields?.length ? ` (${d.fields.join(', ')})` : '')), { status: r.status });
  return d;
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
