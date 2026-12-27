// Sends /api requests to Render; everything else is the website
export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
        const req = new Request(env.API_ORIGIN.replace(/\/+$/, '') + url.pathname + url.search, request);
        req.headers.set('x-proxy-secret', env.PROXY_SECRET || '');
        req.headers.set('x-visitor-ip', request.headers.get('cf-connecting-ip') || '');
        return fetch(req, { redirect: 'manual' });
    },
};