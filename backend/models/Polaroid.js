import mongoose from 'mongoose';

const polaroidSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: '' },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    date: { type: Date, default: Date.now },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    backStory: { type: String, default: '' },
    location: { type: String, default: '' },
    mood: { type: String, default: '' },
    isPinned: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

polaroidSchema.index({ title: 'text', description: 'text', backStory: 'text' });

export default mongoose.model('Polaroid', polaroidSchema);
