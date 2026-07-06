import express from 'express';
import { getVoiceNotes, createVoiceNote, updateVoiceNote, deleteVoiceNote } from '../controllers/voiceNoteController.js';
import protect from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.route('/').get(getVoiceNotes).post(createVoiceNote);
router.route('/:id').patch(updateVoiceNote).delete(deleteVoiceNote);

export default router;
