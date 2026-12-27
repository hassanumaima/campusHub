import { Router } from 'express';
import { getMyRegistrations, cancelRegistration } from '../controllers/registrationController.js';
import { getMyCertificate } from '../controllers/certificateController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

router.use(protect, authorize('student'));

router.get('/mine', getMyRegistrations);
router.get('/:id/certificate', validateId, getMyCertificate);
router.delete('/:id', validateId, cancelRegistration);

export default router;
