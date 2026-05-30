import express from 'express';
import { saveAIHistory, getAIHistory, generateCoverLetter, generateATSScore, tailorResume } from '../backend/config/controllers/aiController.js';
import { protect } from '../backend/config/middleware/authMiddleware.js';

const router = express.Router();

router.route('/history')
  .get(protect, getAIHistory)
  .post(protect, saveAIHistory);

router.post('/cover-letter', protect, generateCoverLetter);
router.post('/ats-score', protect, generateATSScore);
router.post('/tailor-resume', protect, tailorResume);

export default router;
