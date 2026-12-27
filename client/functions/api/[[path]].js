// Cloudflare Pages Function. The browser calls /api on the website's own address and this forwards it to the API server,
// so login cookies work in every browser. Set API_ORIGIN (https://...onrender.com) and PROXY_SECRET in Pages.
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const req = new Request(env.API_ORIGIN.replace(/\/+$/, '') + url.pathname + url.search, request);
  req.headers.set('x-proxy-secret', env.PROXY_SECRET || '');
  req.headers.set('x-visitor-ip', request.headers.get('cf-connecting-ip') || '');
  return fetch(req, { redirect: 'manual' });
}
