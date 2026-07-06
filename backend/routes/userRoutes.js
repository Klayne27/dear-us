import express from 'express';
import { getUsers, updateMe } from '../controllers/userController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getUsers);
router.patch('/me', updateMe);

export default router;
