// ONE phone number is typed in the admin ("contact.phone"). Everything else is derived from it when content.json is built,
// so changing it once changes the visible number, every Call button and every WhatsApp link everywhere.
const digits = (v) => String(v || '').replace(/\D/g, '');
// International digits for wa.me links. A leading + keeps the number as typed; a leading 0 means a local number.
function international(value, countryCode) {
  const raw = String(value || '').trim(), d = digits(raw);
  if (!d) return '';
  if (raw.startsWith('+')) return d;
  if (d.startsWith('0')) return countryCode + d.slice(1);
  return d.length <= 10 ? countryCode + d : d; // 10 digits or fewer = local; longer = already has a country code
}
export function publicContact(c = {}) {
  const raw = String(c.phone || '').trim();
  const cc = digits(c.countryCode) || '91';
  return {
    ...c,
    // extra numbers: shown text plus the tel: form
    others: [c.phone2, c.phone3].filter(Boolean).map((n) => ({ display: n.trim(), phone: (n.trim().startsWith('+') ? '+' : '') + digits(n) })),
    phoneDisplay: raw,                                                   // shown as typed, e.g. "98765 43210"
    phone: (raw.startsWith('+') ? '+' : '') + digits(raw),               // used for tel: links
    whatsapp: c.whatsapp ? international(c.whatsapp, cc) : international(raw, cc), // empty WhatsApp = use the phone number
  };
}
