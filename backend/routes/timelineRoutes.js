import express from 'express';
import {
  getTimelineEvents, getTimelineEvent, createTimelineEvent, updateTimelineEvent, deleteTimelineEvent,
} from '../controllers/timelineController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getTimelineEvents).post(createTimelineEvent);
router.route('/:id').get(getTimelineEvent).patch(updateTimelineEvent).delete(deleteTimelineEvent);

export default router;
