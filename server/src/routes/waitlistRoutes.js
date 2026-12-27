import { Router } from 'express';
import { getMyWaitlist } from '../controllers/waitlistController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/mine', protect, authorize('student'), getMyWaitlist);

export default router;
