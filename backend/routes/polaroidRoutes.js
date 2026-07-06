import express from 'express';
import {
  getPolaroids, createPolaroid, updatePolaroid, deletePolaroid, togglePinPolaroid, reorderPolaroids,
} from '../controllers/polaroidController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getPolaroids).post(createPolaroid);
router.patch('/reorder', reorderPolaroids);
router.route('/:id').patch(updatePolaroid).delete(deletePolaroid);
router.patch('/:id/pin', togglePinPolaroid);

export default router;
