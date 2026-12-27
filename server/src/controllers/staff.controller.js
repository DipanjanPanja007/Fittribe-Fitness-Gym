import mongoose from 'mongoose';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Otp from '../models/Otp.js';
import { Meta } from '../models/Content.js';
import { issueOtp, checkOtp } from '../services/otp.service.js';
import { linkBody } from '../services/emailTemplate.js';
import { sendMail } from '../services/mailer.service.js';
import { rand, sha } from '../utils/crypto.js';
import { httpErr } from '../utils/httpError.js';
import { env } from '../config/env.js';
import { logActivity } from '../services/activity.service.js';
import { diffFields } from '../utils/diff.js';
import { inviteBody, verifyBody, updateBody } from '../validators/staff.validator.js';

// Every team action goes to the server log AND to the admin-only activity log (never with passwords or codes)
const audit = (req, action, summary, extra = {}) => {
  console.log(JSON.stringify({ at: new Date().toISOString(), by: req.user.email, action, summary }));
  return logActivity(req, { action, area: 'team', target: extra.target || '', summary, changes: extra.changes });
};
const isActiveAdmin = (u) => u.role === 'admin' && u.status === 'active';
// Atomic: the admin count can never drop below 1, even if two admins leave at the same moment.
const guard = async () => {
  const ok = await Meta.findOneAndUpdate({ _id: 'admins', count: mongoose.trusted({ $gt: 1 }) }, { $inc: { count: -1 } });
  if (!ok) throw httpErr(409, 'At least one admin must remain');
};
const bump = (n) => Meta.updateOne({ _id: 'admins' }, { $inc: { count: n } }, { upsert: true });

export async function list(_req, res) {
  res.json({ staff: await User.find({}, 'email name role status createdAt').sort('createdAt') });
}

export async function invite(req, res) {
  const b = inviteBody.parse(req.body);
  if (await User.exists({ email: b.email })) throw httpErr(409, 'This email is already added');
  await issueOtp(b.email, 'invite', { role: b.role });
  await audit(req, 'invited', `Sent a verification code to ${b.email} (to be added as ${b.role})`, { target: b.email });
  res.json({ ok: true, message: 'Code sent to that email. Enter it to confirm.' });
}

export async function verify(req, res) {
  const b = verifyBody.parse(req.body);
  const o = await checkOtp(b.email, 'invite', b.code);
  if (!o) throw httpErr(400, 'Invalid or expired code');
  const u = await User.create({ email: b.email, role: o.meta.role });
  if (u.role === 'admin') await bump(1);
  const token = rand();
  await Otp.create({ email: b.email, purpose: 'setup', codeHash: sha(token), expiresAt: new Date(Date.now() + 24 * 36e5) });
  await sendMail(b.email, { subject: 'set up your admin access', title: 'You are invited', text: `You were added as ${u.role}. Set your password (valid 24 hours): ${env.ORIGINS[0]}/admin/set-password?token=${token}\nOr sign in with Google using this email.`,
    body: linkBody(`You were added as ${u.role}.`, `${env.ORIGINS[0]}/admin/set-password?token=${token}`, 'Set your password') });
  await audit(req, 'added', `Added ${u.email} as ${u.role}`, { target: u.email });
  res.status(201).json({ ok: true, id: u._id });
}

export async function update(req, res) {
  const p = updateBody.parse(req.body);
  const t = await User.findById(req.params.id);
  if (!t) throw httpErr(404, 'Not found');
  if (String(t._id) === String(req.user._id)) throw httpErr(400, 'Use resign to change your own role');
  const before = { role: t.role, status: t.status };
  const was = isActiveAdmin(t), will = isActiveAdmin({ ...t.toObject(), ...p });
  if (was && !will) await guard(); else if (!was && will) await bump(1);
  Object.assign(t, p); await t.save();
  if (p.status === 'disabled' || p.role) await Session.deleteMany({ userId: t._id });
  await audit(req, 'updated', `Changed ${t.email}`, { target: t.email, changes: diffFields(before, { role: t.role, status: t.status }) });
  res.json({ ok: true });
}

export async function remove(req, res) {
  const t = await User.findById(req.params.id);
  if (!t) throw httpErr(404, 'Not found');
  if (isActiveAdmin(t)) await guard();
  await t.deleteOne(); await Session.deleteMany({ userId: t._id });
  await audit(req, 'removed', `Removed ${t.email} (${t.role})`, { target: t.email });
  res.json({ ok: true });
}

export async function resign(req, res) {
  await guard(); // the last admin cannot resign
  req.user.role = 'staff'; await req.user.save();
  await audit(req, 'resigned', `${req.user.email} resigned as admin`, { target: req.user.email });
  res.json({ ok: true });
}
