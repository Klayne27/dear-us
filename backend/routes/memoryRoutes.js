import express from 'express';
import {
  getMemories, getMemory, createMemory, updateMemory, deleteMemory, toggleFavoriteMemory, reorderMemories,
} from '../controllers/memoryController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getMemories).post(createMemory);
router.patch('/reorder', reorderMemories); // must precede '/:id'
router.route('/:id').get(getMemory).patch(updateMemory).delete(deleteMemory);
router.patch('/:id/favorite', toggleFavoriteMemory);

export default router;
