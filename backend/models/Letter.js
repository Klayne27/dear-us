import mongoose from 'mongoose';

const letterSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    isDraft: { type: Boolean, default: false },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isFavorite: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

letterSchema.index({ title: 'text', content: 'text' });

export default mongoose.model('Letter', letterSchema);
