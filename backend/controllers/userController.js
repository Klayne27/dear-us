import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import User from '../models/User.js';

// @desc Get both users (partners) - used for profile display
// @route GET /api/users
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  success(res, 200, { items: users }, 'Users fetched');
});

// @desc Update own profile (avatar, name, accent color, relationship start date)
// @route PATCH /api/users/me
export const updateMe = asyncHandler(async (req, res) => {
  const allowed = ['name', 'avatar', 'accentColor', 'relationshipStartDate'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password');
  if (!user) throw new AppError('User not found', 404);
  success(res, 200, { user }, 'Profile updated');
});
