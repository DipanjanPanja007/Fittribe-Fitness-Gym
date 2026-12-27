import mongoose from 'mongoose';
// Class timetable rows.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id, used in URLs and in content.json
  order: { type: Number, default: 0 },                // position in the list (0 = first)
  day: String, time: String, className: String, trainer: String,
});
export default mongoose.model('TimetableEntry', s);
