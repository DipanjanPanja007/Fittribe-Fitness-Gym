// Runs after "vite build" (see package.json). Writes the gym's real title, description and Google data into dist/index.html,
// read from the published content.json, so link previews (WhatsApp, Facebook) and search engines see them without running JavaScript.
// The server can trigger a rebuild after changes (REBUILD_HOOK_URL), which refreshes this.
// It never fails the build: if anything goes wrong it prints a warning and keeps the generic defaults.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { seoTitle, seoDescription, localBusiness } from '../src/utils/seo.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const withV1 = (u) => u.replace(/\/raw\/upload\/(?:v\d+\/)?/, '/raw/upload/v1/'); // same cache-safe address the website uses

async function contentSource() {
  if (process.env.VITE_CONTENT_URL) return process.env.VITE_CONTENT_URL;
  try { // local builds: read it from client/.env
    const m = (await readFile(`${root}.env`, 'utf-8')).match(/^VITE_CONTENT_URL=(.*)$/m);
    return m?.[1]?.trim().replace(/^["']|["']$/g, '') || '';
  } catch { return ''; }
}

async function main() {
  const source = await contentSource();
  if (!source) throw new Error('VITE_CONTENT_URL is not set');
  const c = source.startsWith('http')
    ? await (await fetch(`${withV1(source)}?t=${Date.now()}`)).json()
    : JSON.parse(await readFile(source, 'utf-8')); // a local file path also works (offline builds, tests)
  const title = seoTitle(c), desc = seoDescription(c);
  const block = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}"/>`,
    `<meta property="og:title" content="${esc(title)}"/><meta property="og:type" content="website"/>`,
    `<meta property="og:description" content="${esc(desc)}"/>`,
    `<script type="application/ld+json">${JSON.stringify(localBusiness(c)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
  const file = `${process.env.DIST_DIR || `${root}dist`}/index.html`;
  const html = await readFile(file, 'utf-8');
  if (!html.includes('<!--seo:start-->')) throw new Error('the seo markers are missing in index.html');
  await writeFile(file, html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, () => `<!--seo:start-->\n${block}\n<!--seo:end-->`));
  console.log(`SEO snapshot written for "${c.brand?.name}"`);
}
main().catch((e) => console.warn(`SEO snapshot skipped: ${e.message}`));
