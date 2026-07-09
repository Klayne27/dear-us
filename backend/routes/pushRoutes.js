import express from 'express';
import { getVapidKey, subscribe, unsubscribe } from '../controllers/pushController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/vapid-public-key', getVapidKey);
router.post('/subscribe', subscribe);
router.post('/unsubscribe', unsubscribe);

export default router;
