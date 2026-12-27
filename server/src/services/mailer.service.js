import { env } from '../config/env.js';
import Setting from '../models/Setting.js';
import { frame } from './emailTemplate.js';
import { httpErr } from '../utils/httpError.js';
// HTTPS email API (SMTP ports are blocked on free hosts).
export async function sendMail(to, { subject, title, text, body }) {
  // sender name and heading come from the admin's Gym name, nothing typed here
  const name = (await Setting.findById('brand'))?.value?.name || 'Website admin';
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ sender: { email: env.MAIL_FROM, name }, to: [{ email: to }], subject: `${name}: ${subject}`, textContent: text, htmlContent: frame(name, title, body) }),
  });
  if (!r.ok) { console.error('Brevo error', r.status, await r.text()); throw httpErr(502, 'Email could not be sent. Check BREVO_API_KEY and that MAIL_FROM is a verified sender in Brevo.'); }
}
