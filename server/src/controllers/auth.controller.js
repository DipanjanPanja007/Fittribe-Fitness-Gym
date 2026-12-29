import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Otp from '../models/Otp.js';
import { startSession, endCookies } from '../services/tokens.service.js';
import { issueOtp, checkOtp } from '../services/otp.service.js';
import { verifyGoogleToken } from '../services/googleAuth.service.js';
import { hashPw, checkPw, sha } from '../utils/crypto.js';
import { httpErr } from '../utils/httpError.js';
import { env } from '../config/env.js';
import { loginBody, googleBody, forgotBody, verifyCodeBody, resetBody, setPasswordBody } from '../validators/auth.validator.js';

const invalid = () => httpErr(401, 'Invalid email or password');
// Shown only AFTER the password (or Google sign-in) was correct, so it reveals nothing to a stranger.
const wrongDoor = (role) => httpErr(403, role === 'admin' ? 'This is an admin account. Please use Admin login.' : 'This is a staff account. Please use Staff login.');
const who = (u) => ({ user: { email: u.email, role: u.role } });

export async function login(req, res) {
  const b = loginBody.parse(req.body);
  const u = await User.findOne({ email: b.email });
  const ok = checkPw(b.password, u?.passwordHash); // runs even for unknown emails (same timing)
  if (!u || u.status !== 'active' || (u.lockUntil && u.lockUntil > new Date())) throw invalid();
  if (!ok) {
    u.failed += 1;
    if (u.failed >= 5) { u.lockUntil = new Date(Date.now() + 15 * 60e3); u.failed = 0; }
    await u.save();
    throw invalid();
  }
  u.failed = 0; await u.save();
  if (b.as && u.role !== b.as) throw wrongDoor(u.role); // the role is always decided by the database, never by the screen
  await startSession(res, u._id);
  res.json(who(u));
}

export async function google(req, res) {
  if (!env.GOOGLE_CLIENT_ID) throw httpErr(503, 'Google login is not configured');
  const { credential, as } = googleBody.parse(req.body);
  let p;
  try { p = await verifyGoogleToken(credential); } catch { throw httpErr(401, 'Google sign-in failed'); }
  const u = p.email_verified === true && typeof p.email === 'string' ? await User.findOne({ email: p.email.toLowerCase() }) : null;
  if (!u || u.status !== 'active' || (u.googleSub && u.googleSub !== p.sub)) throw httpErr(403, 'This Google account has no access');
  if (as && u.role !== as) throw wrongDoor(u.role);
  if (!u.googleSub) { u.googleSub = p.sub; await u.save(); } // never auto-creates accounts
  await startSession(res, u._id);
  res.json(who(u));
}

export async function refresh(req, res) {
  const s = req.cookies?.rt && await Session.findOneAndDelete({ tokenHash: sha(req.cookies.rt) }); // rotation
  const u = s && s.expiresAt > new Date() && await User.findById(s.userId);
  if (!u || u.status !== 'active') { endCookies(res); throw httpErr(401, 'Please log in'); }
  await startSession(res, u._id);
  res.json({ ok: true });
}

export async function logout(req, res) {
  if (req.cookies?.rt) await Session.deleteOne({ tokenHash: sha(req.cookies.rt) });
  endCookies(res);
  res.json({ ok: true });
}

export const me = (req, res) => res.json({ user: { email: req.user.email, role: req.user.role, name: req.user.name } });

// Forgot password, step 1: a code is sent ONLY to a registered, active admin or staff member.
// The clear "not registered" message is the owner's choice. It does tell a stranger which emails are on the team,
// so the rate limit on this route must stay.
export async function forgot(req, res) {
  const b = forgotBody.parse(req.body);
  const u = await User.findOne({ email: b.email });                                    // 1. is the email in the database?
  if (!u) throw httpErr(404, 'This email is not registered as admin or staff.');       // 2. no -> message, no email sent
  if (u.status !== 'active') throw httpErr(403, 'This account is disabled. Please contact an admin.');
  await issueOtp(b.email, 'reset'); // 3. yes -> send the code (awaited, so a "wait" or email problem is shown too)
  res.json({ ok: true });
}

// Forgot password, step 2: the emailed code is right -> give a one-time ticket, valid for 10 minutes.
export async function verifyCode(req, res) {
  const b = verifyCodeBody.parse(req.body);
  if (!(await checkOtp(b.email, 'reset', b.code))) throw httpErr(400, 'Invalid or expired code');
  const token = randomBytes(32).toString('hex');
  await Otp.deleteMany({ email: b.email, purpose: 'reset-ok' });
  await Otp.create({ email: b.email, purpose: 'reset-ok', codeHash: sha(token), expiresAt: new Date(Date.now() + 10 * 60e3) });
  res.json({ token });
}

// Step 3: the ticket is used up (works only once) and the new password is saved.
export async function reset(req, res) {
  const b = resetBody.parse(req.body);
  const o = await Otp.findOneAndDelete({ purpose: 'reset-ok', codeHash: sha(b.token), expiresAt: mongoose.trusted({ $gt: new Date() }) });
  if (!o) throw httpErr(400, 'Time is over. Please ask for a new code.');
  const u = await User.findOneAndUpdate({ email: o.email, status: 'active' }, { passwordHash: hashPw(b.password), failed: 0, lockUntil: null });
  if (u) await Session.deleteMany({ userId: u._id }); // log out everywhere
  res.json({ ok: true });
}

export async function setPassword(req, res) {
  const b = setPasswordBody.parse(req.body);
  const o = await Otp.findOneAndDelete({ purpose: 'setup', codeHash: sha(b.token), expiresAt: mongoose.trusted({ $gt: new Date() }) });
  if (!o) throw httpErr(400, 'Link is invalid or expired');
  await User.updateOne({ email: o.email }, { passwordHash: hashPw(b.password) });
  res.json({ ok: true });
}
