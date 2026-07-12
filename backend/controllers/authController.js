import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js';
import User from '../models/User.js';

// @desc Login user
// @route POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new AppError('Username and password are required', 400);
  }
  
  const user = await User.findOne({ username: username.toLowerCase().trim() });
  if (!user) {
    throw new AppError('Invalid username or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid username or password', 401);
  }

  const token = generateToken({ id: user._id });

  success(res, 200, { token, user: user.toSafeObject() }, 'Login successful');
});

// @desc Get current logged-in user
// @route GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  success(res, 200, { user: req.user }, 'Current user fetched');
});

// @desc Logout (client discards token; endpoint provided for completeness)
// @route POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  success(res, 200, null, 'Logged out successfully');
});
