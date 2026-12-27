import mongoose from 'mongoose';
import { User, USER_ROLES } from '../models/User.js';
import { Event, EVENT_STATUSES } from '../models/Event.js';
import { Society } from '../models/Society.js';
import { ApiError } from '../utils/ApiError.js';
import { fillFreeSeats } from '../utils/waitlist.js';

// Makes sure the chosen society exists.
const checkSociety = async (id) => {
  const isKnown = mongoose.isObjectIdOrHexString(id) && (await Society.exists({ _id: id }));
  if (!isKnown) throw new ApiError(400, 'Please choose a society', { society: 'Please choose a society' });
};

export const createOrganizer = async (req, res) => {
  const { name, email, password, society } = req.body;
  await checkSociety(society);
  const user = await User.create({ name, email, password, society, role: 'organizer' });

  await user.populate('society', 'name');
  res.status(201).json({ success: true, user });
};

// Existing events keep the society that ran them, so certificates stay correct.
export const assignOrganizer = async (req, res) => {
  const { society } = req.body;
  await checkSociety(society);

  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'organizer' },
    { society },
    { returnDocument: 'after' }
  ).populate('society', 'name');
  if (!user) throw new ApiError(404, 'Organizer not found');

  res.json({ success: true, user });
};

export const getUsers = async (req, res) => {
  const { role } = req.query;
  if (role && !USER_ROLES.includes(role)) {
    throw new ApiError(400, `Role must be one of: ${USER_ROLES.join(', ')}`);
  }

  const users = await User.find(role ? { role } : {})
    .select('-followedSocieties')
    .sort({ createdAt: -1 })
    .populate('society', 'name');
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
    .populate('organizer', 'name')
    .populate('society', 'name');
  res.json({ success: true, events });
};

export const reviewEvent = async (req, res) => {
  const { status, reason } = req.body;
  if (status !== 'approved' && status !== 'rejected') {
    throw new ApiError(400, 'Status must be approved or rejected');
  }

  const isRejected = status === 'rejected';
  if (isRejected && (typeof reason !== 'string' || reason.trim() === '')) {
    const message = 'Please provide a reason for rejecting the event';
    throw new ApiError(400, message, { reason: message });
  }

  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');
  if (event.status !== 'pending') {
    throw new ApiError(409, `This event has already been ${event.status}`);
  }
  if (!isRejected && event.startsAt <= new Date()) {
    throw new ApiError(400, 'This event has already started, so it cannot be approved');
  }

  const reviewed = await mongoose.connection.transaction(async (session) => {
    // The status is checked again, in case it was reviewed or changed a moment ago.
    const updated = await Event.findOneAndUpdate(
      { _id: event._id, status: 'pending', updatedAt: event.updatedAt },
      { status, rejectionReason: isRejected ? reason : '' },
      { session, runValidators: true, returnDocument: 'after' }
    );
    if (!updated) throw new ApiError(409, 'This event has just changed. Please reload and try again');

    // The organizer may have raised the capacity, or a student may have cancelled in the meantime.
    await fillFreeSeats(event._id, session);
    return updated;
  });
  res.json({ success: true, event: reviewed });
};
