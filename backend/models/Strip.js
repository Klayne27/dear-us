import mongoose from 'mongoose';

// A finished photo-booth strip (replaces the old Polaroid wall).
const stripSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true }, // exported PNG on Cloudinary
    imagePublicId: { type: String, default: '' },
    template: { type: String, default: 'classicWhite' },
    filter: { type: String, default: 'original' },
    isShared: { type: Boolean, default: false }, // came from a shared booth
    isFavorite: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Strip', stripSchema);
