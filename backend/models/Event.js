import mongoose from 'mongoose';

// A shared plan on the couple's calendar (replaces the old Dream bucket list).
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    icon: { type: String, default: 'calendar' }, // key into the frontend's lucide icon set
    date: { type: Date, required: true },
    time: { type: String, default: '' }, // "HH:mm", optional
    location: { type: String, default: '' },
    note: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // set once the "coming up tomorrow" push has gone out (see eventReminders)
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

eventSchema.index({ date: 1 });

export default mongoose.model('Event', eventSchema);
