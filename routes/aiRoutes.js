import express from 'express';
import { saveAIHistory, getAIHistory, generateCoverLetter, generateATSScore, tailorResume } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/history')
  .get(protect, getAIHistory)
  .post(protect, saveAIHistory);

router.post('/cover-letter', protect, generateCoverLetter);
router.post('/ats-score', protect, generateATSScore);
router.post('/tailor-resume', protect, tailorResume);

export default router;
