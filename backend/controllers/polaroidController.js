import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Polaroid from '../models/Polaroid.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import { notifyPartner } from '../services/notificationService.js';

export const getPolaroids = asyncHandler(async (req, res) => {
  const polaroids = await Polaroid.find().sort({ isPinned: -1, order: 1, createdAt: -1 }).populate('author', 'name avatar');
  success(res, 200, { items: polaroids }, 'Polaroids fetched');
});

export const createPolaroid = asyncHandler(async (req, res) => {
  const polaroid = await Polaroid.create({ ...req.body, author: req.user._id });
  notifyPartner(req.user._id, 'polaroid', polaroid.title);
  success(res, 201, { polaroid }, 'Polaroid created');
});

export const updatePolaroid = asyncHandler(async (req, res) => {
  const polaroid = await Polaroid.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!polaroid) throw new AppError('Polaroid not found', 404);
  success(res, 200, { polaroid }, 'Polaroid updated');
});

export const deletePolaroid = asyncHandler(async (req, res) => {
  const polaroid = await Polaroid.findById(req.params.id);
  if (!polaroid) throw new AppError('Polaroid not found', 404);
  if (polaroid.imagePublicId) await deleteFromCloudinary(polaroid.imagePublicId, 'image');
  await polaroid.deleteOne();
  success(res, 200, null, 'Polaroid deleted');
});

export const togglePinPolaroid = asyncHandler(async (req, res) => {
  const polaroid = await Polaroid.findById(req.params.id);
  if (!polaroid) throw new AppError('Polaroid not found', 404);
  polaroid.isPinned = !polaroid.isPinned;
  await polaroid.save();
  success(res, 200, { polaroid }, 'Pin toggled');
});

// @desc Reorder polaroids (drag and drop)
// @route PATCH /api/polaroids/reorder
// @body { order: [{ id, order }] }
export const reorderPolaroids = asyncHandler(async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) throw new AppError('order must be an array', 400);

  await Promise.all(
    order.map(({ id, order: newOrder }) => Polaroid.findByIdAndUpdate(id, { order: newOrder }))
  );

  success(res, 200, null, 'Polaroids reordered');
});
