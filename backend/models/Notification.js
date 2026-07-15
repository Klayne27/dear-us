import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['timeline', 'memory', 'polaroid', 'letter', 'voiceNote', 'event', 'strip', 'idea', 'bucketlist', 'nudge', 'hearts'],
      required: true,
    },
    title: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// auto-expire after 30 days so the collection never grows unbounded
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export default mongoose.model('Notification', notificationSchema);
