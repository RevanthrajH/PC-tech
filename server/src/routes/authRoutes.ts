import { Router } from 'express';
import {
  register,
  verifyEmail,
  login,
  resendVerification,
  logout,
  refresh,
  forgotPassword,
  resetPassword
} from '../controllers/authController';
import { authenticateToken, resendVerificationRateLimiter } from '../middleware/authMiddleware';

const router = Router();

/**
 * AUTHENTICATION & EMAIL VERIFICATION ROUTES
 */

// 1. User Registration (Generates 15-min token & dispatches verification email)
router.post('/register', register);

// 2. Email Verification API (Validates token, sets emailVerified = true, clears token)
router.get('/verify-email', verifyEmail);

// 3. Login Protection (Validates email & password, checks emailVerified === true)
router.post('/login', login);

// 4. Resend Verification Email (Generates new token, rate-limited to 3 emails per 10 mins)
router.post('/resend-verification', resendVerificationRateLimiter, resendVerification);

// 5. User Logout
router.post('/logout', authenticateToken, logout);

// 6. Token Refresh
router.post('/refresh', refresh);

// 7. Password Recovery
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
module.exports = router;
