import mongoose from 'mongoose';

const dreamSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['destination', 'activity'], default: 'destination' },
    description: { type: String, default: '' },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    images: [{ url: String, publicId: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Dream', dreamSchema);
