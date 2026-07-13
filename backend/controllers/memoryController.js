import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Memory from '../models/Memory.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import escapeRegex from '../utils/escapeRegex.js';
import { notifyPartner } from '../services/notificationService.js';

// @route GET /api/memories
export const getMemories = asyncHandler(async (req, res) => {
  const { type, tag, favorite, page = 1, limit = 30, search } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (tag) filter.tags = tag;
  if (favorite === 'true') filter.isFavorite = true;
  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ title: rx }, { description: rx }, { tags: rx }];
  }

  const skip = (Number(page) - 1) * Number(limit);

  // Manual order first (0 = never reordered), newest date as the tiebreaker.
  const [items, total] = await Promise.all([
    Memory.find(filter).sort({ order: 1, date: -1 }).skip(skip).limit(Number(limit)).populate('createdBy', 'name avatar'),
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
  const memory = await Memory.findById(req.params.id);
  if (!memory) throw new AppError('Memory not found', 404);

  // If the media was replaced or removed, destroy the old Cloudinary asset so it
  // doesn't orphan. Only acts when the client actually sends a different
  // publicId — editing just the title/tags leaves the media untouched. The old
  // `type` (before this update) decides the delete resource_type.
  const nextPublicId = req.body.mediaPublicId;
  const mediaChanged = nextPublicId !== undefined && nextPublicId !== memory.mediaPublicId;
  if (mediaChanged && memory.mediaPublicId) {
    await deleteFromCloudinary(memory.mediaPublicId, memory.type === 'photo' ? 'image' : 'video');
  }

  Object.assign(memory, req.body);
  await memory.save();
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

// @route PATCH /api/memories/reorder
// @body { order: [{ id, order }] }
export const reorderMemories = asyncHandler(async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) throw new AppError('order must be an array', 400);
  await Promise.all(
    order.map(({ id, order: newOrder }) => Memory.findByIdAndUpdate(id, { order: newOrder }))
  );
  success(res, 200, null, 'Memories reordered');
});
