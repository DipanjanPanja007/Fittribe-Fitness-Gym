import mongoose from 'mongoose';
// One line of the activity log. Only admins can read it (GET /api/activity). It lives in MongoDB only, never in content.json.
const s = new mongoose.Schema({
  at: { type: Date, default: Date.now, expires: '92d' }, // entries delete themselves after about 3 months
  by: String,       // email of the person who did it
  role: String,     // admin or staff
  action: String,   // created | updated | deleted | published | invited | added | removed | resigned
  area: String,     // plans, trainers, gallery, settings:contact, team, publish ...
  target: String,   // what was changed, in words (an item name, a photo id, an email)
  summary: String,  // one readable line
  changes: [{ _id: false, field: String, from: String, to: String }], // old text -> new text
}, { versionKey: false });
s.index({ at: -1 });
export default mongoose.model('ActivityLog', s);
