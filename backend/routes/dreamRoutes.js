import express from 'express';
import {
  getDreams, createDream, updateDream, deleteDream, toggleCompleteDream,
} from '../controllers/dreamController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getDreams).post(createDream);
router.route('/:id').patch(updateDream).delete(deleteDream);
router.patch('/:id/complete', toggleCompleteDream);

export default router;
