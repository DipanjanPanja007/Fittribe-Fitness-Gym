// Run: npm run check:hardcoded
// Fails if business details from the SAMPLE content (gym name, phone, address, links) are typed inside the website code.
// Everything like that must come from content.json, so changing it once in the admin changes it everywhere.
// Run it before you hand a site to a client.
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const sample = JSON.parse(await readFile(join(root, 'public/content.json'), 'utf-8'));
const digits = (v) => String(v || '').replace(/\D/g, '');
const generic = (u) => /^https:\/\/www\.(facebook|instagram)\.com\/?$/.test(u || ''); // plain site addresses are not business data
const things = {
  'gym name': sample.brand?.name,
  'phone': sample.contact?.phone,
  'phone (as shown)': sample.contact?.phoneDisplay,
  'phone digits': digits(sample.contact?.phone),
  'phone digits (no leading 0)': digits(sample.contact?.phone).replace(/^0/, ''),
  'WhatsApp number': sample.contact?.whatsapp,
  'address': sample.contact?.address,
  'latitude': String(sample.contact?.lat ?? ''),
  'longitude': String(sample.contact?.lng ?? ''),
  'Facebook link': generic(sample.social?.facebook) ? '' : sample.social?.facebook,
  'Instagram link': generic(sample.social?.instagram) ? '' : sample.social?.instagram,
};
const needles = Object.entries(things).filter(([, v]) => v && String(v).length >= 6).map(([name, v]) => [name, String(v).toLowerCase()]);

async function files(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await files(p)));
    else if (/\.(jsx?|css|html|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}
const list = [...(await files(join(root, 'src'))), join(root, 'index.html')];
const hits = [];
for (const f of list) {
  const lines = (await readFile(f, 'utf-8')).split('\n');
  lines.forEach((line, i) => {
    for (const [name, needle] of needles) if (line.toLowerCase().includes(needle)) hits.push(`${relative(root, f)}:${i + 1}  has the ${name}`);
  });
}
if (hits.length) {
  console.log(`FOUND ${hits.length} typed-in business detail(s). Move them into content.json (the admin panel):\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: checked ${list.length} files. No business details are typed in the code, so everything follows the admin panel.`);
