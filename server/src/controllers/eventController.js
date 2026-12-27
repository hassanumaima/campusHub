import mongoose from 'mongoose';
import { Event, EVENT_CATEGORIES } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { WaitlistEntry } from '../models/WaitlistEntry.js';
import { ApiError } from '../utils/ApiError.js';
import { findOwnEvent } from '../utils/findOwnEvent.js';
import { getPosition } from '../utils/waitlist.js';

// _id breaks ties, so events with equal dates keep a fixed order across pages.
const SORT_OPTIONS = {
  soonest: { startsAt: 1, _id: 1 },
  latest: { startsAt: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
};

// Reads a positive whole number from the query string, with a default and an upper limit.
const toPositiveInt = (value, fallback, max) => {
  const number = Number.parseInt(value, 10);
  return number > 0 ? Math.min(number, max) : fallback;
};

// Makes characters such as ( and * match literally in a regular expression.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Pick only the fields an organizer may set. organizer, society and status are never read from the client.
const pickEventFields = ({
  title,
  description,
  category,
  venue,
  startsAt,
  capacity,
  posterUrl,
}) => ({
  title,
  description,
  category,
  venue,
  startsAt: new Date(startsAt),
  capacity,
  posterUrl: posterUrl ?? '',
});

// The third argument tells the form which field the message belongs to.
const fieldError = (field, message) => new ApiError(400, message, { [field]: message });

const checkStartsInFuture = (startsAt) => {
  if (Number.isNaN(startsAt.getTime())) throw fieldError('startsAt', 'Start date is not valid');
  if (startsAt <= new Date()) throw fieldError('startsAt', 'Start date must be in the future');
};

export const getEvents = async (req, res) => {
  const { search, category, upcoming, sort = 'soonest' } = req.query;
  const page = toPositiveInt(req.query.page, 1, 10000);
  const limit = toPositiveInt(req.query.limit, 9, 50);

  const filter = { status: 'approved' };

  if (search) {
    const pattern = new RegExp(escapeRegex(String(search).trim().slice(0, 100)), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }, { venue: pattern }];
  }
  if (category) {
    if (!EVENT_CATEGORIES.includes(category)) {
      throw new ApiError(400, `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`);
    }
    filter.category = category;
  }
  if (upcoming === 'true') filter.startsAt = { $gt: new Date() };

  if (!Object.hasOwn(SORT_OPTIONS, sort)) {
    throw new ApiError(400, `Sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`);
  }

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort(SORT_OPTIONS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('organizer', 'name')
      .populate('society', 'name'),
    Event.countDocuments(filter),
  ]);

  res.json({
    success: true,
    events,
    page,
    totalPages: Math.ceil(total / limit),
    total,
  });
};

export const getEvent = async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('organizer', 'name')
    .populate('society', 'name logoUrl');

  const isOwner = req.user && event?.organizer?._id.equals(req.user._id);
  const isAdmin = req.user?.role === 'admin';

  // 404 rather than 403, so the reply does not reveal that a hidden event exists.
  if (!event || (event.status !== 'approved' && !isOwner && !isAdmin)) {
    throw new ApiError(404, 'Event not found');
  }

  let isRegistered = false;
  let waitlistPosition = null;
  if (req.user?.role === 'student') {
    const own = { event: event._id, student: req.user._id };
    const [registration, entry] = await Promise.all([
      Registration.exists(own),
      WaitlistEntry.findOne(own),
    ]);
    isRegistered = Boolean(registration);
    if (entry) waitlistPosition = await getPosition(entry);
  }

  res.json({ success: true, event, isRegistered, waitlistPosition });
};

export const getMyEvents = async (req, res) => {
  const events = await Event.find({ organizer: req.user._id }).sort({ startsAt: -1 });
  res.json({ success: true, events });
};

export const createEvent = async (req, res) => {
  const fields = pickEventFields(req.body);
  checkStartsInFuture(fields.startsAt);

  const event = await Event.create({
    ...fields,
    organizer: req.user._id,
    society: req.user.society,
    status: 'pending',
  });
  res.status(201).json({ success: true, event });
};

export const updateEvent = async (req, res) => {
  const event = await findOwnEvent(req.params.id, req.user);
  if (event.startsAt <= new Date()) throw new ApiError(400, 'Past events cannot be edited');
  if (await Registration.exists({ event: event._id, attended: true })) {
    throw new ApiError(400, 'This event cannot be edited because attendance has started');
  }

  const fields = pickEventFields(req.body);
  checkStartsInFuture(fields.startsAt);

  // Every edit goes back to the admin, so changes cannot skip approval.
  const changes = { ...fields, status: 'pending', rejectionReason: '' };
  event.set(changes);
  await event.validate();

  // The filter checks the capacity at the moment of saving, in case a student registers meanwhile.
  const updated = await Event.findOneAndUpdate(
    { _id: event._id, registrationCount: { $lte: event.capacity } },
    changes,
    { returnDocument: 'after' }
  );
  if (!updated) {
    throw fieldError('capacity', 'Capacity cannot be less than the number of registered students');
  }
  res.json({ success: true, event: updated });
};

export const deleteEvent = async (req, res) => {
  const event = await findOwnEvent(req.params.id, req.user);

  await mongoose.connection.transaction(async (session) => {
    const { deletedCount } = await Event.deleteOne(
      { _id: event._id, registrationCount: 0 },
      { session }
    );
    if (deletedCount === 0) {
      throw new ApiError(400, 'Events with registrations cannot be deleted');
    }
    await WaitlistEntry.deleteMany({ event: event._id }, { session });
  });

  res.json({ success: true, message: 'Event deleted' });
};
