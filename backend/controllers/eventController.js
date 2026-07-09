import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import Event from '../models/Event.js';
import { notifyPartner } from '../services/notificationService.js';

export const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().sort('date').populate('createdBy', 'name avatar');
  success(res, 200, { items: events }, 'Events fetched');
});

export const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create({ ...req.body, createdBy: req.user._id });
  notifyPartner(req.user._id, 'event', event.title);
  success(res, 201, { event }, 'Event created');
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError('Event not found', 404);
  if (String(event.createdBy) !== String(req.user._id)) {
    throw new AppError('You can only delete events you added', 403);
  }
  await event.deleteOne();
  success(res, 200, null, 'Event deleted');
});
