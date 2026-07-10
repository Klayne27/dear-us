import streamifier from 'streamifier';
import cloudinary from '../config/cloudinary.js';

// Upload presets (created in the Cloudinary console, Signing Mode: Signed).
// They normalize files at upload time — e.g. capping image dimensions and
// applying q_auto so huge phone photos don't eat storage. Env-gated: when the
// vars are unset, uploads behave exactly as before.
const presetFor = (resourceType) =>
  resourceType === 'video'
    ? process.env.CLOUDINARY_UPLOAD_PRESET_VIDEO
    : process.env.CLOUDINARY_UPLOAD_PRESET_IMAGE;

export const uploadBufferToCloudinary = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    const preset = presetFor(options.resource_type);
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'our-universe',
        resource_type: 'auto',
        ...(preset ? { upload_preset: preset } : {}),
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });

export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.error('Cloudinary delete failed:', err.message);
  }
};
