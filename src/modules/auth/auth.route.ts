import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authRateLimiter } from '../../middlewares/rateLimit.middleware.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from './auth.validation.js';

const router = Router();
const controller = new AuthController();

router.post('/register', authRateLimiter, validateRequest(registerSchema), controller.register);
router.post('/login', authRateLimiter, validateRequest(loginSchema), controller.login);
router.post('/logout', validateRequest(refreshTokenSchema), controller.logout);
router.post('/refresh-token', validateRequest(refreshTokenSchema), controller.refreshToken);
router.post('/forgot-password', authRateLimiter, validateRequest(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', authRateLimiter, validateRequest(resetPasswordSchema), controller.resetPassword);

// Protected auth route
router.post('/change-password', protect, validateRequest(changePasswordSchema), controller.changePassword);

export default router;
export { router as authRoutes };
