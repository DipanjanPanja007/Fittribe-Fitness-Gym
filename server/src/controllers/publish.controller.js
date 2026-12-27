import { publish, getStatus } from '../services/publisher.service.js';
import { logActivity } from '../services/activity.service.js';
import { httpErr } from '../utils/httpError.js';
// GET /api/publish/status -> which version visitors see, when it was published, and whether the last upload failed
export async function status(_req, res) {
  res.json(await getStatus());
}
// POST /api/publish -> rebuild content.json from the database and upload it now
export async function publishNow(req, res) {
  let r;
  try { r = await publish(); } catch (e) { throw httpErr(502, `Publishing failed: ${e.message}`); }
  await logActivity(req, { action: 'published', area: 'publish', target: `version ${r.version}`, summary: 'Published the website content manually' });
  res.json({ ok: true, ...r });
}
