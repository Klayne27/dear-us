import express from 'express';
import { getVapidKey, subscribe, unsubscribe, sendTest, resubscribe } from '../controllers/pushController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// No JWT here: the service worker calls this in the background when the push
// service rotates an endpoint. The known old endpoint is the credential.
router.post('/resubscribe', resubscribe);

router.use(protect);

router.get('/vapid-public-key', getVapidKey);
router.post('/subscribe', subscribe);
router.post('/unsubscribe', unsubscribe);
router.post('/test', sendTest);

export default router;
