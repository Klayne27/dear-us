import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Song from '../models/Song.js';

export const getSongs = asyncHandler(async (req, res) => {
  const songs = await Song.find().sort({ order: 1, dateAdded: 1 }).populate('addedBy', 'name avatar');
  success(res, 200, { items: songs }, 'Songs fetched');
});

export const createSong = asyncHandler(async (req, res) => {
  const song = await Song.create({ ...req.body, addedBy: req.user._id });
  success(res, 201, { song }, 'Song created');
});

export const updateSong = asyncHandler(async (req, res) => {
  const song = await Song.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!song) throw new AppError('Song not found', 404);
  success(res, 200, { song }, 'Song updated');
});

export const deleteSong = asyncHandler(async (req, res) => {
  const song = await Song.findByIdAndDelete(req.params.id);
  if (!song) throw new AppError('Song not found', 404);
  success(res, 200, null, 'Song deleted');
});

// @desc Reorder playlist (drag and drop)
// @route PATCH /api/songs/reorder
// @body { order: [{ id, order }] }
export const reorderSongs = asyncHandler(async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) throw new AppError('order must be an array', 400);

  await Promise.all(
    order.map(({ id, order: newOrder }) => Song.findByIdAndUpdate(id, { order: newOrder }))
  );

  success(res, 200, null, 'Playlist reordered');
});
