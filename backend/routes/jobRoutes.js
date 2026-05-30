import express from 'express';
import { getJobs, createJob, updateJob, deleteJob } from '../backend/config/controllers/jobController.js';
import { protect } from '../backend/config/middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getJobs)
  .post(protect, createJob);

router.route('/:id')
  .put(protect, updateJob)
  .delete(protect, deleteJob);

export default router;
