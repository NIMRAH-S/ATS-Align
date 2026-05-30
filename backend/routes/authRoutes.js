import express from 'express';
import {
  registerUser,
  loginUser,
  googleLogin,
  getMe,
  updateMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
} from '../backend/config/controllers/authController.js';
import { protect } from '../backend/config/middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);

export default router;
