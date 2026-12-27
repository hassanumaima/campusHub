import { Router } from 'express';
import {
  getEvents,
  getEvent,
  getMyEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import { registerForEvent } from '../controllers/registrationController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import { requireFields } from '../middleware/requireFields.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

const organizerOnly = [protect, authorize('organizer')];
// capacity is a number, so the Event model checks it instead.
const requireEventFields = requireFields('title', 'description', 'category', 'venue', 'startsAt');

router.get('/', getEvents);
// Must come before /:id, or Express would treat "mine" as an id.
router.get('/mine', organizerOnly, getMyEvents);
router.get('/:id', validateId, optionalAuth, getEvent);

router.post('/', organizerOnly, requireEventFields, createEvent);
router.put('/:id', organizerOnly, validateId, requireEventFields, updateEvent);
router.delete('/:id', organizerOnly, validateId, deleteEvent);

router.post('/:id/register', protect, authorize('student'), validateId, registerForEvent);

export default router;
