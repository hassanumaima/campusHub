import { Router } from 'express';
import {
  createOrganizer,
  assignOrganizer,
  getUsers,
  getAllEvents,
  reviewEvent,
} from '../controllers/adminController.js';
import { createSociety, updateSociety } from '../controllers/societyController.js';
import { getAdminStats } from '../controllers/statsController.js';
import { protect, authorize } from '../middleware/auth.js';
import { requireFields } from '../middleware/requireFields.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

// Every route below is for admins only.
router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);

router.get('/users', getUsers);
router.post(
  '/organizers',
  requireFields('name', 'email', 'password', 'society'),
  createOrganizer
);
router.patch('/organizers/:id/society', validateId, requireFields('society'), assignOrganizer);

const requireSocietyFields = requireFields('name', 'description', 'category');
router.post('/societies', requireSocietyFields, createSociety);
router.put('/societies/:id', validateId, requireSocietyFields, updateSociety);

router.get('/events', getAllEvents);
router.patch('/events/:id/status', validateId, requireFields('status'), reviewEvent);

export default router;
