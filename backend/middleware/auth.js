import jwt from 'jsonwebtoken';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/apiResponse.js';
import User from '../models/User.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Not authorized, no token provided', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      throw new AppError('User no longer exists', 401);
    }
    req.user = user;
    next();
  } catch (err) {
    throw new AppError('Not authorized, invalid or expired token', 401);
  }
});

export default protect;
