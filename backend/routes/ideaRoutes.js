import express from 'express';
import { getIdeas, createIdea, toggleLikeIdea, deleteIdea } from '../controllers/ideaController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getIdeas).post(createIdea);
router.patch('/:id/like', toggleLikeIdea);
router.delete('/:id', deleteIdea);

export default router;
