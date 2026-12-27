import mongoose from 'mongoose';
// Facilities shown in the About section.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id, used in URLs and in content.json
  order: { type: Number, default: 0 },                // position in the list (0 = first)
  name: String, desc: String,
});
export default mongoose.model('Facility', s);
