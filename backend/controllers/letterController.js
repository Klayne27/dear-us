import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Letter from '../models/Letter.js';

export const getLetters = asyncHandler(async (req, res) => {
  const { draft } = req.query;
  const filter = {};
  if (draft === 'true') filter.isDraft = true;
  if (draft === 'false') filter.isDraft = false;
  const letters = await Letter.find(filter).sort({ isPinned: -1, sentAt: -1 }).populate('author', 'name avatar');
  success(res, 200, { items: letters }, 'Letters fetched');
});

export const getLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findById(req.params.id).populate('author', 'name avatar');
  if (!letter) throw new AppError('Letter not found', 404);
  success(res, 200, { letter }, 'Letter fetched');
});

export const createLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.create({ ...req.body, author: req.user._id });
  success(res, 201, { letter }, 'Letter created');
});

export const updateLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!letter) throw new AppError('Letter not found', 404);
  success(res, 200, { letter }, 'Letter updated');
});

export const deleteLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findByIdAndDelete(req.params.id);
  if (!letter) throw new AppError('Letter not found', 404);
  success(res, 200, null, 'Letter deleted');
});

export const toggleFavoriteLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findById(req.params.id);
  if (!letter) throw new AppError('Letter not found', 404);
  letter.isFavorite = !letter.isFavorite;
  await letter.save();
  success(res, 200, { letter }, 'Favorite toggled');
});

export const togglePinLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findById(req.params.id);
  if (!letter) throw new AppError('Letter not found', 404);
  letter.isPinned = !letter.isPinned;
  await letter.save();
  success(res, 200, { letter }, 'Pin toggled');
});
