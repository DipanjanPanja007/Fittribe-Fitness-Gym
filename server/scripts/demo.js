// Run: npm run demo
// Copies the demo content in client/public/content.json into the database and publishes it.
// Only EMPTY sections are filled. Opening hours and the map pin are always updated.
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { connectOrExit } from '../src/config/db.js';
import Setting from '../src/models/Setting.js';
import { LIST_RESOURCES } from '../src/config/resources.js';
import { publish } from '../src/services/publisher.service.js';

await connectOrExit();
const demo = JSON.parse(await readFile(new URL('../../client/public/content.json', import.meta.url), 'utf-8'));
const current = async (key) => (await Setting.findById(key))?.value;
const save = (key, value) => Setting.updateOne({ _id: key }, { $set: { value } }, { upsert: true });
const empty = (v) => !v || (typeof v === 'object' && !Object.values(v).some(Boolean));

// 1. text sections
for (const key of ['about', 'offer', 'plansNote']) if (empty(await current(key))) await save(key, demo[key]);
// 2. hours and map pin (your other contact details are kept)
await save('schedule', demo.schedule);
const { lat, lng, mapLink } = demo.contact;
await save('contact', { ...((await current('contact')) || demo.contact), lat, lng, mapLink });
// 3. lists. Facilities and FAQs also get any demo entry you don't have yet; other lists are filled only when empty
for (const { key, Model } of LIST_RESOURCES) {
  const field = { facilities: 'name', faqs: 'q' }[key];
  const have = await Model.find().lean();
  if (!demo[key]?.length || (have.length && !field)) continue;
  const add = demo[key].filter((d) => !have.some((h) => h[field] === d[field]));
  if (!add.length) continue;
  await Model.insertMany(add.map((item, i) => ({ ...item, id: randomUUID().slice(0, 8), order: have.length + i })));
  console.log('Added to', key, add.length);
}
try { const r = await publish({ cleanup: false }); console.log(`Published version ${r.version}`); }
catch (e) { console.log('Saved in the database, but not published:', e.message); }
await mongoose.disconnect();
