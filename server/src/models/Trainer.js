import mongoose from 'mongoose';
// Trainers.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // short public id, used in URLs and in content.json
  order: { type: Number, default: 0 },                // position in the list (0 = first)
  name: String, role: String, bio: String, photoId: String, photo: String, // photoId = Cloudinary file, photo = ready-made picture link
});
export default mongoose.model('Trainer', s);
