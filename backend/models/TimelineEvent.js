import mongoose from 'mongoose';

const timelineEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    date: { type: Date, required: true },
    images: [{ url: String, publicId: String }],
    videos: [{ url: String, publicId: String }],
    voiceRecording: { url: String, publicId: String },
    location: {
      name: { type: String, default: '' },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

timelineEventSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('TimelineEvent', timelineEventSchema);
