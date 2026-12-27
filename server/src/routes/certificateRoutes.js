import { Router } from 'express';
import { verifyCertificate } from '../controllers/certificateController.js';
import { verifyLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/:certificateId', verifyLimiter, verifyCertificate);

export default router;
