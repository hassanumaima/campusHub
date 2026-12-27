import { Router } from 'express';
import { createOrganizer, getUsers } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import { requireFields } from '../middleware/requireFields.js';

const router = Router();

// Every route below is for admins only.
router.use(protect, authorize('admin'));

router.get('/users', getUsers);
router.post(
  '/organizers',
  requireFields('name', 'email', 'password', 'society'),
  createOrganizer
);

export default router;
