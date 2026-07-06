import express from 'express';
import {
  getLetters, getLetter, createLetter, updateLetter, deleteLetter, toggleFavoriteLetter, togglePinLetter,
} from '../controllers/letterController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getLetters).post(createLetter);
router.route('/:id').get(getLetter).patch(updateLetter).delete(deleteLetter);
router.patch('/:id/favorite', toggleFavoriteLetter);
router.patch('/:id/pin', togglePinLetter);

export default router;
