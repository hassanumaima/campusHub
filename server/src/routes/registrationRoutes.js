import { Router } from 'express';
import { getMyRegistrations, cancelRegistration } from '../controllers/registrationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

router.use(protect, authorize('student'));

router.get('/mine', getMyRegistrations);
router.delete('/:id', validateId, cancelRegistration);

export default router;
