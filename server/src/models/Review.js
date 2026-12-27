import mongoose from 'mongoose';
// Customer reviews shown on the site.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id, used in URLs and in content.json
  order: { type: Number, default: 0 },                // position in the list (0 = first)
  name: String, meta: String, text: String,
});
export default mongoose.model('Review', s);
