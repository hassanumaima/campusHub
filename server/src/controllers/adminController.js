import { User, USER_ROLES } from '../models/User.js';
import { Event, EVENT_STATUSES } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import { addSeatInfo } from '../utils/addSeatInfo.js';

export const createOrganizer = async (req, res) => {
  const { name, email, password, society } = req.body;
  const user = await User.create({ name, email, password, society, role: 'organizer' });

  res.status(201).json({ success: true, user });
};

export const getUsers = async (req, res) => {
  const { role } = req.query;
  if (role && !USER_ROLES.includes(role)) {
    throw new ApiError(400, `Role must be one of: ${USER_ROLES.join(', ')}`);
  }

  const users = await User.find(role ? { role } : {}).sort({ createdAt: -1 });
  res.json({ success: true, users });
};

export const getAllEvents = async (req, res) => {
  const { status } = req.query;
  if (status && !EVENT_STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${EVENT_STATUSES.join(', ')}`);
  }

  // Oldest change first, so the event that has waited longest is on top.
  const events = await Event.find(status ? { status } : {})
    .sort({ updatedAt: 1 })
    .populate('organizer', 'name society');
  res.json({ success: true, events: await addSeatInfo(events) });
};

export const reviewEvent = async (req, res) => {
  const { status, reason } = req.body;
  if (status !== 'approved' && status !== 'rejected') {
    throw new ApiError(400, 'Status must be approved or rejected');
  }

  const isRejected = status === 'rejected';
  if (isRejected && (typeof reason !== 'string' || reason.trim() === '')) {
    throw new ApiError(400, 'Please provide a reason for rejecting the event');
  }

  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');
  if (event.status !== 'pending') {
    throw new ApiError(409, `This event has already been ${event.status}`);
  }
  if (!isRejected && event.startsAt <= new Date()) {
    throw new ApiError(400, 'This event has already started, so it cannot be approved');
  }

  event.set({ status, rejectionReason: isRejected ? reason : '' });
  await event.save();
  res.json({ success: true, event });
};
