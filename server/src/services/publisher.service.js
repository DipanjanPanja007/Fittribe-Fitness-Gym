import { v2 as cloudinary } from 'cloudinary';
import PublishState from '../models/PublishState.js';
import { buildContent } from './contentBuilder.service.js';
import { cleanupOrphans } from './cloudStore.service.js';
import { env } from '../config/env.js';
/*
  PUBLISHING FLOW (always in this order, never in parallel):
    1. the controller saves the change in MongoDB            <- permanent copy
    2. publish() builds the full content.json from MongoDB
    3. the file is uploaded to Cloudinary (old cached copy is cleared)
    4. visitors' browsers read that file. They never call this server.
  If step 3 fails, the data is still safe in MongoDB. We mark it "dirty" and retry automatically.
*/
// The public address visitors use. The /v1/ form is the one Cloudinary clears from its cache on every overwrite.
export const contentUrl = () => `https://res.cloudinary.com/${cloudinary.config().cloud_name}/raw/upload/v1/${env.FOLDER}/content.json`;

let chain = Promise.resolve(); // makes publishes run one at a time, so each one sees all earlier saves
let retryTimer = null;
let retries = 0;
let rebuildTimer = null;

export function publish(opts = {}) {
  chain = chain.then(() => doPublish(opts), () => doPublish(opts));
  return chain;
}

async function doPublish({ cleanup = true } = {}) {
  const prev = await PublishState.findById('state');
  const version = (prev?.version || 0) + 1;
  const publishedAt = new Date();
  const content = await buildContent({ version, publishedAt: publishedAt.toISOString() }, true); // true = the visitor version
  const ends = (content.offers || []).map((o) => new Date(o.expiresAt).getTime());
  const offerExpiresAt = ends.length ? new Date(Math.min(...ends)) : null; // remembered so an ended offer is removed from the file later
  try {
    const body = Buffer.from(JSON.stringify(content)).toString('base64');
    await cloudinary.uploader.upload(`data:application/json;base64,${body}`, { resource_type: 'raw', folder: env.FOLDER, public_id: 'content.json', overwrite: true, invalidate: true });
  } catch (e) {
    const msg = String(e.message || e.error?.message || e).slice(0, 300);
    await PublishState.updateOne({ _id: 'state' }, { $set: { dirty: true, lastError: msg } }, { upsert: true });
    scheduleRetry();
    throw new Error(msg);
  }
  retries = 0;
  await PublishState.updateOne({ _id: 'state' }, { $set: { version, publishedAt, url: contentUrl(), dirty: false, lastError: '', offerExpiresAt } }, { upsert: true });
  scheduleRebuild();
  if (cleanup) cleanupOrphans(); // fire and forget
  return { version, publishedAt, url: contentUrl() };
}

// Used after every admin save. Never throws: the save already succeeded, so we just report the publish result.
export async function publishAfterSave() {
  try {
    const r = await publish();
    return { published: true, version: r.version };
  } catch (e) {
    return { published: false, warning: `Saved in the database, but publishing to Cloudinary failed (${e.message}). It will retry automatically, or click Publish now.` };
  }
}

export async function getStatus() {
  const s = await PublishState.findById('state');
  return { version: s?.version || 0, publishedAt: s?.publishedAt || null, url: contentUrl(), dirty: !!s?.dirty, lastError: s?.lastError || '' };
}

// On server start: publish again if the last upload failed (or nothing was ever published).
export async function retryIfDirty() {
  const s = await PublishState.findById('state');
  if (!s || s.dirty) await publish().catch((e) => console.error('Publish retry failed:', e.message));
}

// After a failed upload, try again in 2 minutes (up to 5 times).
function scheduleRetry() {
  if (retryTimer || retries >= 5) return;
  retries += 1;
  retryTimer = setTimeout(() => { retryTimer = null; publish().catch(() => {}); }, 2 * 60_000);
}

// Optional: tells the website host to rebuild (SEO snapshot). Many edits in a row cause just one rebuild.
function scheduleRebuild() {
  if (!env.REBUILD_HOOK_URL) return;
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => fetch(env.REBUILD_HOOK_URL, { method: 'POST' }).catch(() => {}), 5 * 60_000);
}
