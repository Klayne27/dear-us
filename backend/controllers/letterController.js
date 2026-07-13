import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Letter from '../models/Letter.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import { notifyPartner } from '../services/notificationService.js';

// One real letter per person per day — drafts don't count until they're sent.
const hasSentToday = (userId) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  return Letter.exists({ author: userId, isDraft: false, sentAt: { $gte: startOfDay } });
};

const DAILY_LIMIT_MESSAGE = "You've already sent a letter today. One a day keeps them precious 💌";

export const getLetters = asyncHandler(async (req, res) => {
  const { draft, page = 1, limit = 30 } = req.query;
  const filter = {};
  if (draft === 'true') filter.isDraft = true;
  if (draft === 'false') filter.isDraft = false;
  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Letter.find(filter)
      .sort({ isPinned: -1, sentAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('author', 'name avatar'),
    Letter.countDocuments(filter),
  ]);

  success(res, 200, {
    items,
    total,
    page: Number(page),
    hasMore: skip + items.length < total,
  }, 'Letters fetched');
});

export const getLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findById(req.params.id).populate('author', 'name avatar');
  if (!letter) throw new AppError('Letter not found', 404);
  success(res, 200, { letter }, 'Letter fetched');
});

export const createLetter = asyncHandler(async (req, res) => {
  if (!req.body.isDraft && (await hasSentToday(req.user._id))) {
    throw new AppError(DAILY_LIMIT_MESSAGE, 429);
  }
  const letter = await Letter.create({ ...req.body, author: req.user._id });
  if (!letter.isDraft) notifyPartner(req.user._id, 'letter', letter.title);
  success(res, 201, { letter }, 'Letter created');
});

export const updateLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findById(req.params.id);
  if (!letter) throw new AppError('Letter not found', 404);

  // Sending a draft counts as today's letter and gets a fresh send date.
  const sendingDraft = letter.isDraft && req.body.isDraft === false;
  if (sendingDraft) {
    if (await hasSentToday(req.user._id)) throw new AppError(DAILY_LIMIT_MESSAGE, 429);
    req.body.sentAt = new Date();
  }

  Object.assign(letter, req.body);
  await letter.save();
  if (sendingDraft) notifyPartner(req.user._id, 'letter', letter.title);
  success(res, 200, { letter }, 'Letter updated');
});

export const deleteLetter = asyncHandler(async (req, res) => {
  const letter = await Letter.findById(req.params.id);
  if (!letter) throw new AppError('Letter not found', 404);
  if (letter.image?.publicId) await deleteFromCloudinary(letter.image.publicId, 'image');
  await letter.deleteOne();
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

// Mark a letter opened by the current user (idempotent — the seal only breaks once).
export const markLetterRead = asyncHandler(async (req, res) => {
  const letter = await Letter.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { readBy: req.user._id } },
    { new: true }
  ).populate('author', 'name avatar');
  if (!letter) throw new AppError('Letter not found', 404);
  success(res, 200, { letter }, 'Letter marked read');
});

// Count of received letters the current user hasn't opened yet (drives the badge).
// Own letters and drafts never count.
export const getUnreadLetterCount = asyncHandler(async (req, res) => {
  const count = await Letter.countDocuments({
    isDraft: false,
    author: { $ne: req.user._id },
    readBy: { $ne: req.user._id },
  });
  success(res, 200, { count }, 'Unread letter count');
});
