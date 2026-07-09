import express from 'express';
import { getStrips, createStrip, deleteStrip, toggleFavoriteStrip } from '../controllers/stripController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getStrips).post(createStrip);
router.delete('/:id', deleteStrip);
router.patch('/:id/favorite', toggleFavoriteStrip);

export default router;
