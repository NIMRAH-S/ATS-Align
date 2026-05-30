import express from 'express';
import { getStats, getRecentUsers, updateUserPlan, restrictUser, unrestrictUser, deleteUser } from '../backend/config/controllers/adminController.js';
import { protect, admin } from '../backend/config/middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, admin, getStats);
router.get('/users/recent', protect, admin, getRecentUsers);
router.put('/users/:id/plan', protect, admin, updateUserPlan);
router.put('/users/:id/restrict', protect, admin, restrictUser);
router.put('/users/:id/unrestrict', protect, admin, unrestrictUser);
router.delete('/users/:id', protect, admin, deleteUser);

export default router;
