import mongoose from 'mongoose';
// Frequently asked questions.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id, used in URLs and in content.json
  order: { type: Number, default: 0 },                // position in the list (0 = first)
  q: String, a: String,
});
export default mongoose.model('Faq', s);
