import { Router } from 'express';
import { register, login, logout, getMe } from '../controllers/authController.js';
import { optionalAuth } from '../middleware/auth.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiter.js';
import { requireFields } from '../middleware/requireFields.js';

const router = Router();

router.post(
  '/register',
  registerLimiter,
  requireFields('name', 'email', 'password', 'rollNumber'),
  register
);
router.post('/login', loginLimiter, requireFields('email', 'password'), login);
router.post('/logout', logout);
router.get('/me', optionalAuth, getMe);

export default router;
