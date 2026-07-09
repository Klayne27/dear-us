import mongoose from 'mongoose';

const memorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['photo', 'video', 'voice'], required: true },
    mediaUrl: { type: String, required: true },
    mediaPublicId: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    tags: [{ type: String, trim: true }],
    isFavorite: { type: Boolean, default: false },
    order: { type: Number, default: 0 }, // manual sort position (0 = fall back to date)
    date: { type: Date, default: Date.now },
    location: {
      name: { type: String, default: '' },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

memorySchema.index({ title: 'text', description: 'text', tags: 'text' });

export default mongoose.model('Memory', memorySchema);
