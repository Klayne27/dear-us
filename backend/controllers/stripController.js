import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Strip from '../models/Strip.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import { notifyPartner } from '../services/notificationService.js';

export const getStrips = asyncHandler(async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Strip.find().sort('-createdAt').skip(skip).limit(Number(limit)).populate('createdBy', 'name avatar'),
    Strip.countDocuments(),
  ]);

  success(res, 200, {
    items,
    total,
    page: Number(page),
    hasMore: skip + items.length < total,
  }, 'Strips fetched');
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
