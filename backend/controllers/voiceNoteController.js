import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import VoiceNote from '../models/VoiceNote.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';
import { notifyPartner } from '../services/notificationService.js';

export const getVoiceNotes = asyncHandler(async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    VoiceNote.find().sort('-date').skip(skip).limit(Number(limit)).populate('createdBy', 'name avatar'),
    VoiceNote.countDocuments(),
  ]);

  success(res, 200, {
    items,
    total,
    page: Number(page),
    hasMore: skip + items.length < total,
  }, 'Voice notes fetched');
});

export const createVoiceNote = asyncHandler(async (req, res) => {
  const note = await VoiceNote.create({ ...req.body, createdBy: req.user._id });
  notifyPartner(req.user._id, 'voiceNote', note.title);
  success(res, 201, { note }, 'Voice note created');
});

export const updateVoiceNote = asyncHandler(async (req, res) => {
  const note = await VoiceNote.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!note) throw new AppError('Voice note not found', 404);
  success(res, 200, { note }, 'Voice note updated');
});

export const deleteVoiceNote = asyncHandler(async (req, res) => {
  const note = await VoiceNote.findById(req.params.id);
  if (!note) throw new AppError('Voice note not found', 404);
  if (note.audioPublicId) await deleteFromCloudinary(note.audioPublicId, 'video');
  await note.deleteOne();
  success(res, 200, null, 'Voice note deleted');
});
