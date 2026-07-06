import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Song from '../models/Song.js';

export const getSongs = asyncHandler(async (req, res) => {
  const songs = await Song.find().sort('-dateAdded').populate('addedBy', 'name avatar');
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
