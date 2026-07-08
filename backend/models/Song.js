import mongoose from 'mongoose';

const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, default: '' },
    spotifyLink: { type: String, default: '' },
    youtubeLink: { type: String, default: '' },
    memoryDescription: { type: String, default: '' },
    order: { type: Number, default: 0 },
    dateAdded: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

songSchema.index({ title: 'text', artist: 'text', album: 'text' });

export default mongoose.model('Song', songSchema);
