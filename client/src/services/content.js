const LOCAL = '/content.json'; // SAMPLE data shipped with the website. It has no trainers or gallery photos.

// Cloudinary clears its cache only for the /v1/ form of the address. An address with no version, or with a fixed
// version number copied from the Media Library (/v1764012345/), would keep showing an OLD copy. So whatever is in
// client/.env, we always switch to the /v1/ form.
const withV1 = (u) => u.replace(/\/raw\/upload\/(?:v\d+\/)?/, '/raw/upload/v1/');

// Public pages read ONE static JSON file from the CDN (Cloudinary). They never call the API or the database.
// The result carries a `_source` note saying where the data really came from (shown by the ?debug badge).
export async function loadContent() {
  const configured = import.meta.env.VITE_CONTENT_URL;
  const url = configured ? withV1(configured.trim()) : '';
  const where = import.meta.env.DEV ? url : 'the content file'; // the address is never printed on a live site
  let problem = '';
  if (!url) {
    problem = 'VITE_CONTENT_URL is not set (restart the dev server after editing client/.env)';
    console.error(`${problem}. Showing SAMPLE data.`);
  } else {
    try {
      // ?t=<minute> avoids an old copy kept by the browser; no-cache makes the browser re-check with the CDN
      const r = await fetch(`${url}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      console.info(`Content loaded from ${where}`, data.meta ? `(version ${data.meta.version}, published ${data.meta.publishedAt})` : '(no version info)');
      return { ...data, _source: { url, sample: false } };
    } catch (e) {
      problem = e.message;
      console.error(`Could not load ${where} (${e.message}). Showing SAMPLE data instead. "Failed to fetch" usually means a network or CORS block.`);
    }
  }
  // Last resort: the sample file, so the page is never blank. The badge makes it obvious that this is NOT live data.
  const sample = await (await fetch(LOCAL)).json();
  return { ...sample, _source: { url: LOCAL, sample: true, error: problem } };
}
