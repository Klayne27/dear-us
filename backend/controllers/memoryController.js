import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Memory from '../models/Memory.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import escapeRegex from '../utils/escapeRegex.js';
import { notifyPartner } from '../services/notificationService.js';

// @route GET /api/memories
export const getMemories = asyncHandler(async (req, res) => {
  const { type, tag, favorite, sort = '-date', page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (tag) filter.tags = tag;
  if (favorite === 'true') filter.isFavorite = true;
  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ title: rx }, { description: rx }, { tags: rx }];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Memory.find(filter).sort(sort).skip(skip).limit(Number(limit)).populate('createdBy', 'name avatar'),
    Memory.countDocuments(filter),
  ]);

  success(res, 200, {
    items,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    hasMore: skip + items.length < total,
  }, 'Memories fetched');
});

export const getMemory = asyncHandler(async (req, res) => {
  const memory = await Memory.findById(req.params.id).populate('createdBy', 'name avatar');
  if (!memory) throw new AppError('Memory not found', 404);
  success(res, 200, { memory }, 'Memory fetched');
});

export const createMemory = asyncHandler(async (req, res) => {
  const memory = await Memory.create({ ...req.body, createdBy: req.user._id });
  notifyPartner(req.user._id, 'memory', memory.title);
  success(res, 201, { memory }, 'Memory created');
});

export const updateMemory = asyncHandler(async (req, res) => {
  const memory = await Memory.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!memory) throw new AppError('Memory not found', 404);
  success(res, 200, { memory }, 'Memory updated');
});

export const deleteMemory = asyncHandler(async (req, res) => {
  const memory = await Memory.findById(req.params.id);
  if (!memory) throw new AppError('Memory not found', 404);
  if (memory.mediaPublicId) {
    await deleteFromCloudinary(memory.mediaPublicId, memory.type === 'photo' ? 'image' : 'video');
  }
  await memory.deleteOne();
  success(res, 200, null, 'Memory deleted');
});

export const toggleFavoriteMemory = asyncHandler(async (req, res) => {
  const memory = await Memory.findById(req.params.id);
  if (!memory) throw new AppError('Memory not found', 404);
  memory.isFavorite = !memory.isFavorite;
  await memory.save();
  success(res, 200, { memory }, 'Favorite toggled');
});
