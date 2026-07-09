import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Strip from '../models/Strip.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import { notifyPartner } from '../services/notificationService.js';

export const getStrips = asyncHandler(async (req, res) => {
  const strips = await Strip.find().sort('-createdAt').populate('createdBy', 'name avatar');
  success(res, 200, { items: strips }, 'Strips fetched');
});

export const createStrip = asyncHandler(async (req, res) => {
  const strip = await Strip.create({ ...req.body, createdBy: req.user._id });
  notifyPartner(req.user._id, 'strip', strip.isShared ? 'our shared booth strip' : '');
  success(res, 201, { strip }, 'Strip saved');
});

export const deleteStrip = asyncHandler(async (req, res) => {
  const strip = await Strip.findById(req.params.id);
  if (!strip) throw new AppError('Strip not found', 404);
  if (strip.imagePublicId) await deleteFromCloudinary(strip.imagePublicId, 'image');
  await strip.deleteOne();
  success(res, 200, null, 'Strip deleted');
});

export const toggleFavoriteStrip = asyncHandler(async (req, res) => {
  const strip = await Strip.findById(req.params.id);
  if (!strip) throw new AppError('Strip not found', 404);
  strip.isFavorite = !strip.isFavorite;
  await strip.save();
  success(res, 200, { strip }, 'Favorite toggled');
});
