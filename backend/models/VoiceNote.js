import mongoose from 'mongoose';

const voiceNoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    audioUrl: { type: String, required: true },
    audioPublicId: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('VoiceNote', voiceNoteSchema);
