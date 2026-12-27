import Setting from '../models/Setting.js';
import { publishAfterSave } from '../services/publisher.service.js';
import { logActivity } from '../services/activity.service.js';
import { settingSchemas } from '../validators/settings.validator.js';
import { diffValue } from '../utils/diff.js';
import { httpErr } from '../utils/httpError.js';
const schemaFor = (key) => {
  if (!Object.hasOwn(settingSchemas, key)) throw httpErr(404, 'Unknown setting'); // also blocks keys like __proto__
  return settingSchemas[key];
};
// GET /api/settings/:key
export async function getSetting(req, res) {
  schemaFor(req.params.key);
  res.json({ key: req.params.key, value: (await Setting.findById(req.params.key))?.value ?? null });
}
// PUT /api/settings/:key  body: { value }   flow: validate -> save in MongoDB -> write the activity log -> publish
export async function saveSetting(req, res) {
  const key = req.params.key;
  const value = schemaFor(key).parse(req.body?.value);
  const before = (await Setting.findById(key))?.value ?? null;
  await Setting.updateOne({ _id: key }, { $set: { value, updatedBy: req.user.email } }, { upsert: true });
  const changes = diffValue(key, before, value); // old text -> new text, field by field
  if (changes.length) await logActivity(req, { action: 'updated', area: `settings:${key}`, target: key, summary: `Changed ${key}`, changes });
  res.json({ ok: true, saved: true, ...(await publishAfterSave()) });
}
