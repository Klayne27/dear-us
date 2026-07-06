import express from 'express';
import { getSongs, createSong, updateSong, deleteSong } from '../controllers/songController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getSongs).post(createSong);
router.route('/:id').patch(updateSong).delete(deleteSong);

export default router;
