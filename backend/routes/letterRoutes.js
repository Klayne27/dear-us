import express from 'express';
import {
  getLetters, getLetter, createLetter, updateLetter, deleteLetter,
  toggleFavoriteLetter, togglePinLetter, markLetterRead, getUnreadLetterCount,
} from '../controllers/letterController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getLetters).post(createLetter);
// Static path must be registered before the '/:id' param route.
router.get('/unread-count', getUnreadLetterCount);
router.route('/:id').get(getLetter).patch(updateLetter).delete(deleteLetter);
router.patch('/:id/favorite', toggleFavoriteLetter);
router.patch('/:id/pin', togglePinLetter);
router.patch('/:id/read', markLetterRead);

export default router;
