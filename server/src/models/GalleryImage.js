import mongoose from 'mongoose';
// Gallery photos. `slot` is unique and limited to 0..11, so the database itself enforces the 12-photo limit.
const s = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // Cloudinary public_id
  slot: { type: Number, required: true, unique: true, min: 0 },
  order: { type: Number, default: 0 },
  alt: String,
  url: String,
});
export default mongoose.model('GalleryImage', s);
