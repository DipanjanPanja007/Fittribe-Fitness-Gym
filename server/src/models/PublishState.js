import mongoose from 'mongoose';
// Remembers what visitors currently see: one document with _id "state".
const s = new mongoose.Schema({
  _id: String,
  version: { type: Number, default: 0 }, // goes up by 1 on every successful publish
  publishedAt: Date,
  url: String,                            // public address of content.json
  dirty: { type: Boolean, default: false }, // true = data is saved but the JSON upload failed
  lastError: String,
  offerExpiresAt: Date,                   // earliest end time of an offer inside the published file (tells us when to publish again)
}, { timestamps: true });
export default mongoose.model('PublishState', s);
