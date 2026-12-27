import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  modelName: { type: String, required: true },
  modelUrl: { type: String, required: true },
  background: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
  wireframe: { type: Boolean, required: true },
  timestamp: { type: Date, default: Date.now, immutable: true },
}, { versionKey: false });
schema.index({ timestamp: -1 });
export const Settings = mongoose.model('Settings', schema);
