import asyncHandler from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import Memory from '../models/Memory.js';
import TimelineEvent from '../models/TimelineEvent.js';
import Letter from '../models/Letter.js';
import VoiceNote from '../models/VoiceNote.js';
import Event from '../models/Event.js';
import Polaroid from '../models/Polaroid.js';
import User from '../models/User.js';

// @desc Get relationship-wide statistics
// @route GET /api/stats
export const getStats = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [photosCount, videosCount, placesVisited, lettersCount, voiceNotesCount, upcomingPlans, polaroidsCount, anyUser] =
    await Promise.all([
      Memory.countDocuments({ type: 'photo' }),
      Memory.countDocuments({ type: 'video' }),
      Memory.countDocuments({ 'location.name': { $ne: '' } }),
      Letter.countDocuments({ isDraft: false }),
      VoiceNote.countDocuments(),
      Event.countDocuments({ date: { $gte: startOfToday } }),
      Polaroid.countDocuments(),
      User.findOne({ relationshipStartDate: { $ne: null } }),
    ]);

  let daysTogether = null;
  if (anyUser?.relationshipStartDate) {
    daysTogether = Math.floor(
      (Date.now() - new Date(anyUser.relationshipStartDate).getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  success(res, 200, {
    photosCount,
    videosCount,
    placesVisited,
    lettersCount,
    voiceNotesCount,
    upcomingPlans,
    polaroidsCount,
    daysTogether,
    relationshipStartDate: anyUser?.relationshipStartDate || null,
  }, 'Stats fetched');
});
