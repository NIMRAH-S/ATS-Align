import express from 'express';
import { getResumes, getResume, createResume, updateResume, deleteResume, duplicateResume } from '../backend/config/controllers/resumeController.js';
import { protect } from '../backend/config/middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getResumes)
  .post(protect, createResume);

router.route('/:id')
  .get(protect, getResume)
  .put(protect, updateResume)
  .delete(protect, deleteResume);

router.post('/:id/duplicate', protect, duplicateResume);

export default router;
