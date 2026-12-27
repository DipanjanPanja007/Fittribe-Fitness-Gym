import Setting from '../models/Setting.js';
// Small data fixes that run every time the server starts. Each one is safe to run again.
export async function runMigrations() {
  // Old versions stored the phone twice (phone + phoneDisplay). Now there is ONE phone number; the rest is derived.
  const c = await Setting.findById('contact');
  if (c?.value && 'phoneDisplay' in c.value) {
    const { phoneDisplay, ...rest } = c.value;
    await Setting.updateOne({ _id: 'contact' }, { $set: { value: { ...rest, phone: phoneDisplay || rest.phone, countryCode: rest.countryCode || '91' } } });
    console.log('Migration: contact now uses one phone number');
  }
}
