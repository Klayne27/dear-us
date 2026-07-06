import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';

// @desc Upload a single media file (image/video/audio) to Cloudinary
// @route POST /api/upload
export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No file provided', 400);
  }

  let resourceType = 'image';
  if (req.file.mimetype.startsWith('video')) resourceType = 'video';
  if (req.file.mimetype.startsWith('audio')) resourceType = 'video'; // cloudinary treats audio under video pipeline

  const result = await uploadBufferToCloudinary(req.file.buffer, { resource_type: resourceType });

  success(res, 201, {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    duration: result.duration || null,
    format: result.format,
  }, 'File uploaded successfully');
});
