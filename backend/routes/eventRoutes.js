import express from 'express';
import { getEvents, createEvent, deleteEvent } from '../controllers/eventController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getEvents).post(createEvent);
router.delete('/:id', deleteEvent);

export default router;
