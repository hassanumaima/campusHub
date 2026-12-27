import { Router } from 'express';
import {
  getEvents,
  getEvent,
  getMyEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import {
  getAttendance,
  markAttendance,
  undoAttendance,
  downloadAttendance,
} from '../controllers/attendanceController.js';
import { getFeedback, saveFeedback } from '../controllers/feedbackController.js';
import { registerForEvent } from '../controllers/registrationController.js';
import { getMyStats } from '../controllers/statsController.js';
import { joinWaitlist, leaveWaitlist } from '../controllers/waitlistController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import { requireFields } from '../middleware/requireFields.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

const organizerOnly = [protect, authorize('organizer')];
const studentOnly = [protect, authorize('student')];
// capacity is a number, so the Event model checks it instead.
const requireEventFields = requireFields('title', 'description', 'category', 'venue', 'startsAt');

router.get('/', getEvents);
// Must come before /:id, or Express would treat "mine" as an id.
router.get('/mine', organizerOnly, getMyEvents);
router.get('/mine/stats', organizerOnly, getMyStats);
router.get('/:id', validateId, optionalAuth, getEvent);

router.post('/', organizerOnly, requireEventFields, createEvent);
router.put('/:id', organizerOnly, validateId, requireEventFields, updateEvent);
router.delete('/:id', organizerOnly, validateId, deleteEvent);

router.post('/:id/register', studentOnly, validateId, registerForEvent);
router.post('/:id/waitlist', studentOnly, validateId, joinWaitlist);
router.delete('/:id/waitlist', studentOnly, validateId, leaveWaitlist);

router.get('/:id/feedback', validateId, optionalAuth, getFeedback);
router.put('/:id/feedback', studentOnly, validateId, saveFeedback);

// The controllers also check that the event belongs to this organizer.
router.get('/:id/attendance', organizerOnly, validateId, getAttendance);
router.get('/:id/attendance.csv', organizerOnly, validateId, downloadAttendance);
router.post(
  '/:id/attendance',
  organizerOnly,
  validateId,
  requireFields('ticketCode'),
  markAttendance
);
router.delete('/:id/attendance/:registrationId', organizerOnly, validateId, undoAttendance);

export default router;
