// Decorated emails. Mail apps block scripts and style sheets, so everything is inline and table based.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const note = 'font-size:13px;color:#5b6075';
// outer card with the business name on top
export const frame = (name, title, body) => `<div style="background:#f1f3f7;padding:24px 12px;font-family:Arial,sans-serif;color:#1f2230">
<table role="presentation" align="center" width="100%" style="max-width:440px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#14161f;color:#ffc53d;padding:20px;text-align:center;font-size:20px;font-weight:bold">${esc(name)}</td></tr>
<tr><td style="padding:24px;text-align:center"><h2 style="margin:0 0 16px;font-size:18px">${esc(title)}</h2>${body}</td></tr></table></div>`;
// The code in one box. Email apps block scripts, so no button inside an email can copy.
// The six digits are ONE piece of text: press and hold (phone) or double-click (computer) picks all of them.
export const codeBody = (code) => `<p style="margin:0 auto 14px;display:inline-block;padding:14px 16px 14px 24px;background:#eef1f8;border:1px solid #d5d9e5;border-radius:12px;font:bold 32px monospace;letter-spacing:8px;user-select:all;-webkit-user-select:all">${esc(code)}</p>
<p style="${note}">To copy: press and hold the code (phone) or double-click it (computer).</p>
<p style="${note}">Expires in 10 minutes. If you did not ask for it, ignore this email.</p>`;
// a real link button, used for invitations
export const linkBody = (text, url, label) => `<p>${esc(text)}</p><p><a href="${esc(url)}" style="display:inline-block;padding:12px 24px;background:#01639b;color:#fff;border-radius:24px;text-decoration:none;font-weight:bold">${esc(label)}</a></p><p style="${note}">The link works for 24 hours.</p>`;
