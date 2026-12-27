import mongoose from 'mongoose';
// Membership plans.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id, used in URLs and in content.json
  order: { type: Number, default: 0 },                // position in the list (0 = first)
  name: String, price: String, per: String, perks: [String], popular: Boolean,
});
export default mongoose.model('Plan', s);
