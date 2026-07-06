import express from 'express';
import { login, getMe, logout } from '../controllers/authController.js';
import protect from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateLogin } from '../validators/authValidator.js';

const router = express.Router();

router.post('/login', login);
router.get('/me', getMe);
router.post('/logout', logout);

export default router;
