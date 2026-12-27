// LEGACY: the old single "main" document. Only the seed/migration script reads it now. Meta also stores the admin counter.
import mongoose from 'mongoose';
const s = new mongoose.Schema({ _id: String, data: { type: Object, default: {} }, updatedBy: String, history: { type: Array, default: [] } }, { timestamps: true, minimize: false });
export const Content = mongoose.model('Content', s);
export const Meta = mongoose.model('Meta', new mongoose.Schema({ _id: String, count: Number }));
