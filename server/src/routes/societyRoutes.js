import { Router } from 'express';
import {
  getSocieties,
  getSociety,
  followSociety,
  unfollowSociety,
  getFollowedEvents,
} from '../controllers/societyController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

const studentOnly = [protect, authorize('student')];

router.get('/', optionalAuth, getSocieties);
router.get('/following/events', studentOnly, getFollowedEvents);
router.get('/:id', validateId, optionalAuth, getSociety);
router.post('/:id/follow', studentOnly, validateId, followSociety);
router.delete('/:id/follow', studentOnly, validateId, unfollowSociety);

export default router;
