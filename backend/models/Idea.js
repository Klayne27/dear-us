import mongoose from 'mongoose';

// A date/adventure idea one of the couple proposes. Once BOTH users have
// hearted it (likes holds both ids) it graduates to the shared bucketlist —
// there is no separate flag, the bucketlist is derived from likes.length.
const ideaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    note: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

ideaSchema.index({ createdAt: -1 });

export default mongoose.model('Idea', ideaSchema);
