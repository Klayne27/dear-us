import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import TimelineEvent from '../models/TimelineEvent.js';
import { notifyPartner } from '../services/notificationService.js';

export const getTimelineEvents = asyncHandler(async (req, res) => {
  const events = await TimelineEvent.find().sort('date').populate('createdBy', 'name avatar');
  success(res, 200, { items: events }, 'Timeline fetched');
});

export const getTimelineEvent = asyncHandler(async (req, res) => {
  const event = await TimelineEvent.findById(req.params.id).populate('createdBy', 'name avatar');
  if (!event) throw new AppError('Timeline event not found', 404);
  success(res, 200, { event }, 'Timeline event fetched');
});

export const createTimelineEvent = asyncHandler(async (req, res) => {
  const event = await TimelineEvent.create({ ...req.body, createdBy: req.user._id });
  notifyPartner(req.user._id, 'timeline', event.title);
  success(res, 201, { event }, 'Timeline event created');
});

export const updateTimelineEvent = asyncHandler(async (req, res) => {
  const event = await TimelineEvent.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!event) throw new AppError('Timeline event not found', 404);
  success(res, 200, { event }, 'Timeline event updated');
});

export const deleteTimelineEvent = asyncHandler(async (req, res) => {
  const event = await TimelineEvent.findByIdAndDelete(req.params.id);
  if (!event) throw new AppError('Timeline event not found', 404);
  success(res, 200, null, 'Timeline event deleted');
});
