import mongoose from 'mongoose';
// One document per single-value section: brand, contact, social, offer, about, rating, plansNote, schedule, timezone.
// _id is the section name and `value` holds its data.
const s = new mongoose.Schema({ _id: String, value: mongoose.Schema.Types.Mixed, updatedBy: String }, { timestamps: true, minimize: false });
export default mongoose.model('Setting', s);
