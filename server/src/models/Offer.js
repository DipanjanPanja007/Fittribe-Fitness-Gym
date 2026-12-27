import mongoose from 'mongoose';
// Offer popups. Each offer has an end time. When it passes, the offer is deleted automatically (see services/offerExpiry.service.js).
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id
  order: { type: Number, default: 0 },
  title: String,
  badge: String,                                      // big highlight, for example "20% OFF"
  text: String,                                       // the offer details
  ctaLabel: String,                                   // button text; the button opens WhatsApp. Empty = no button
  expiresAt: { type: Date, required: true },          // when the offer ends
  showExpiry: { type: Boolean, default: true },       // show the end date and a countdown to visitors
  active: { type: Boolean, default: true },           // switch an offer off without deleting it
});
// MongoDB's own safety net: it deletes the document by itself within about a minute after expiresAt,
// even if our server is asleep. (While the server is awake it deletes the offer at the exact second and logs it.)
s.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export default mongoose.model('Offer', s);
