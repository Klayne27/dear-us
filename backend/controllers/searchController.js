import asyncHandler from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import Memory from '../models/Memory.js';
import TimelineEvent from '../models/TimelineEvent.js';
import Letter from '../models/Letter.js';
import Song from '../models/Song.js';
import Polaroid from '../models/Polaroid.js';
import escapeRegex from '../utils/escapeRegex.js';

// @desc Global search across all content types
// @route GET /api/search?q=
export const globalSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return success(res, 200, {
      memories: [], timeline: [], letters: [], songs: [], polaroids: [],
    }, 'Empty query');
  }

  const regex = { $regex: escapeRegex(q), $options: 'i' };

  const [memories, timeline, letters, songs, polaroids] = await Promise.all([
    Memory.find({ $or: [{ title: regex }, { description: regex }, { tags: regex }] }).limit(20),
    TimelineEvent.find({ $or: [{ title: regex }, { description: regex }] }).limit(20),
    Letter.find({ $or: [{ title: regex }, { content: regex }], isDraft: false }).limit(20),
    Song.find({ $or: [{ title: regex }, { artist: regex }, { album: regex }] }).limit(20),
    Polaroid.find({ $or: [{ title: regex }, { description: regex }, { backStory: regex }] }).limit(20),
  ]);

  success(res, 200, { memories, timeline, letters, songs, polaroids }, 'Search results');
});
