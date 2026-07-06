import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Dream from '../models/Dream.js';

export const getDreams = asyncHandler(async (req, res) => {
  const dreams = await Dream.find().sort('-createdAt').populate('createdBy', 'name avatar');
  success(res, 200, { items: dreams }, 'Dreams fetched');
});

export const createDream = asyncHandler(async (req, res) => {
  const dream = await Dream.create({ ...req.body, createdBy: req.user._id });
  success(res, 201, { dream }, 'Dream created');
});

export const updateDream = asyncHandler(async (req, res) => {
  const dream = await Dream.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!dream) throw new AppError('Dream not found', 404);
  success(res, 200, { dream }, 'Dream updated');
});

export const deleteDream = asyncHandler(async (req, res) => {
  const dream = await Dream.findByIdAndDelete(req.params.id);
  if (!dream) throw new AppError('Dream not found', 404);
  success(res, 200, null, 'Dream deleted');
});

export const toggleCompleteDream = asyncHandler(async (req, res) => {
  const dream = await Dream.findById(req.params.id);
  if (!dream) throw new AppError('Dream not found', 404);
  dream.isCompleted = !dream.isCompleted;
  dream.completedAt = dream.isCompleted ? new Date() : null;
  if (dream.isCompleted) dream.progress = 100;
  await dream.save();
  success(res, 200, { dream }, 'Dream completion toggled');
});
