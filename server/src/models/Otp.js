import mongoose from 'mongoose';
const s = new mongoose.Schema({
  email: String, purpose: String, codeHash: String, meta: Object, issues: Number, windowStart: Date, validUntil: Date, attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 }, createdAt: { type: Date, default: Date.now },
});
s.index({ email: 1, purpose: 1 });
export default mongoose.model('Otp', s);
