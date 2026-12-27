import mongoose from 'mongoose';
const s = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, tokenHash: { type: String, unique: true }, expiresAt: { type: Date, expires: 0 } });
export default mongoose.model('Session', s);
