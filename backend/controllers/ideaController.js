import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Idea from '../models/Idea.js';
import { notifyPartner } from '../services/notificationService.js';

export const getIdeas = asyncHandler(async (req, res) => {
  const ideas = await Idea.find().sort('-createdAt').populate('createdBy', 'name avatar');
  success(res, 200, { items: ideas }, 'Ideas fetched');
});

export const createIdea = asyncHandler(async (req, res) => {
  const { title, note = '' } = req.body;
  // Proposing an idea counts as your own heart — the partner's heart seals it.
  const idea = await Idea.create({ title, note, createdBy: req.user._id, likes: [] });
  await idea.populate('createdBy', 'name avatar');
  notifyPartner(req.user._id, 'idea', idea.title);
  success(res, 201, { idea }, 'Idea created');
});

export const toggleLikeIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findById(req.params.id);
  if (!idea) throw new AppError('Idea not found', 404);

  const userId = String(req.user._id);
  const hadLiked = idea.likes.some((id) => String(id) === userId);
  if (hadLiked) {
    idea.likes = idea.likes.filter((id) => String(id) !== userId);
  } else {
    idea.likes.push(req.user._id);
  }
  await idea.save();
  await idea.populate('createdBy', 'name avatar');

  // Second heart just landed → it's officially on the bucketlist.
  if (!hadLiked && idea.likes.length >= 2) {
    notifyPartner(req.user._id, 'bucketlist', idea.title);
  }

  success(res, 200, { idea }, hadLiked ? 'Heart removed' : 'Idea hearted');
});

// Poke the partner to heart a still-unsealed idea (in-app + push notification).
export const nudgeIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findById(req.params.id);
  if (!idea) throw new AppError('Idea not found', 404);
  if (idea.likes.length >= 2) throw new AppError('This idea is already sealed', 400);
  notifyPartner(req.user._id, 'nudge', idea.title);
  success(res, 200, null, 'Nudge sent');
});

export const deleteIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findById(req.params.id);
  if (!idea) throw new AppError('Idea not found', 404);
  if (String(idea.createdBy) !== String(req.user._id)) {
    throw new AppError('You can only delete ideas you added', 403);
  }
  await idea.deleteOne();
  success(res, 200, null, 'Idea deleted');
});
