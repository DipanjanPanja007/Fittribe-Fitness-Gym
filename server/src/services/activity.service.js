import ActivityLog from '../models/ActivityLog.js';
// Writes one line in the activity log. Logging must never break the real action, so a failure is only printed.
// Never put passwords, codes or tokens in `entry`.
export async function logActivity(req, entry) {
  try {
    await ActivityLog.create({ by: req.user.email, role: req.user.role, ...entry, changes: (entry.changes || []).slice(0, 30) });
  } catch (e) { console.error('Activity log failed:', e.message); }
}
// For things the server does by itself (for example an offer that ended). No person is logged in, so "system" is shown.
export async function logSystem(entry) {
  try {
    await ActivityLog.create({ by: 'system', role: 'system', ...entry, changes: (entry.changes || []).slice(0, 30) });
  } catch (e) { console.error('Activity log failed:', e.message); }
}
