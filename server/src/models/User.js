import mongoose from 'mongoose';
const s = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, default: '', maxlength: 80 },
  role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  passwordHash: String, googleSub: String, failed: { type: Number, default: 0 }, lockUntil: Date,
}, { timestamps: true });
export default mongoose.model('User', s);
