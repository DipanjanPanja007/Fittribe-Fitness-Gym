// Decorated emails. Mail apps block scripts and style sheets, so everything is inline and table based.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const note = 'font-size:13px;color:#5b6075';
// outer card with the business name on top
export const frame = (name, title, body) => `<div style="background:#f1f3f7;padding:24px 12px;font-family:Arial,sans-serif;color:#1f2230">
<table role="presentation" align="center" width="100%" style="max-width:440px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#14161f;color:#ffc53d;padding:20px;text-align:center;font-size:20px;font-weight:bold">${esc(name)}</td></tr>
<tr><td style="padding:24px;text-align:center"><h2 style="margin:0 0 16px;font-size:18px">${esc(title)}</h2>${body}</td></tr></table></div>`;
// six digit boxes, then a button. Email cannot copy by itself, so the button opens a small page that does
export const codeBody = (code, copyUrl) => `<table role="presentation" align="center" style="border-spacing:6px;background:#eef1f8;border-radius:12px"><tr>${[...code].map((d) => `<td style="background:#fff;border:1px solid #d5d9e5;border-radius:8px;width:34px;height:46px;text-align:center;font-size:24px;font-weight:bold">${d}</td>`).join('')}</tr></table>
<p style="margin:20px 0"><a href="${esc(copyUrl)}" style="display:inline-block;padding:13px 32px;background:#01639b;color:#fff;border-radius:24px;text-decoration:none;font-weight:bold">Copy code</a></p>
<p style="${note}">Expires in 10 minutes. If you did not ask for it, ignore this email.</p>`;
// a real link button, used for invitations
export const linkBody = (text, url, label) => `<p>${esc(text)}</p><p><a href="${esc(url)}" style="display:inline-block;padding:12px 24px;background:#01639b;color:#fff;border-radius:24px;text-decoration:none;font-weight:bold">${esc(label)}</a></p><p style="${note}">The link works for 24 hours.</p>`;
