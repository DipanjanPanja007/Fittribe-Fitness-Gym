import { timingSafeEqual } from 'node:crypto';
import Otp from '../models/Otp.js';
import { sendMail } from './mailer.service.js';
import { env } from '../config/env.js';
import { codeBody } from './emailTemplate.js';
import { code6, sha } from '../utils/crypto.js';
import { httpErr } from '../utils/httpError.js';
export async function issueOtp(email, purpose, meta = {}) {
  const old = await Otp.findOne({ email, purpose });
  if (old && Date.now() - old.createdAt < 60_000) throw httpErr(429, 'Wait 60 seconds before requesting another code');
  const fresh = old?.windowStart && Date.now() - old.windowStart < 3_600_000;
  const issues = fresh ? old.issues + 1 : 1;
  if (issues > 5) throw httpErr(429, 'Too many codes requested. Try again in an hour.');
  const code = code6();
  await Otp.deleteMany({ email, purpose });
  await Otp.create({ email, purpose, meta, issues, windowStart: fresh ? old.windowStart : new Date(), codeHash: sha(code), validUntil: new Date(Date.now() + 10 * 60_000), expiresAt: new Date(Date.now() + 60 * 60_000) });
  const title = purpose === 'reset' ? 'Password reset code' : 'Email verification code';
  await sendMail(email, { subject: title.toLowerCase(), title, text: `Your verification code is ${code}. It expires in 10 minutes.`, body: codeBody(code, `${env.ORIGINS[0]}/copy-code.html#${code}`) });
}
export async function checkOtp(email, purpose, code) {
  const d = await Otp.findOne({ email, purpose });
  if (!d || !d.validUntil || d.validUntil < new Date()) return null;
  if (d.attempts >= 5) { await d.deleteOne(); return null; }
  d.attempts += 1; await d.save();
  const a = Buffer.from(sha(code)), b = Buffer.from(d.codeHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  await d.deleteOne();
  return d;
}
