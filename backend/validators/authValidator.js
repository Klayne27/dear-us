import { AppError } from '../utils/apiResponse.js';

export const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  if (!username || typeof username !== 'string' || username.trim().length < 2) {
    throw new AppError('A valid username is required', 400);
  }
  if (!password || typeof password !== 'string' || password.length < 4) {
    throw new AppError('A valid password is required', 400);
  }
  next();
};
