import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { fillFreeSeats } from '../utils/waitlist.js';

// Explains why no seat could be taken.
const getRefusal = (event) => {
  if (!event || event.status !== 'approved') return new ApiError(404, 'Event not found');
  if (event.startsAt <= new Date()) return new ApiError(400, 'This event has already started');
  return new ApiError(409, 'This event is full');
};

export const registerForEvent = async (req, res) => {
  const eventId = req.params.id;
  const student = req.user._id;

  if (await Registration.exists({ event: eventId, student })) {
    throw new ApiError(409, 'You are already registered for this event');
  }

  // A transaction saves both changes or neither, so the count always matches the registrations.
  const registration = await mongoose.connection.transaction(async (session) => {
    // The check and the +1 are one atomic step. If two students want the last seat,
    // MongoDB lets one through, and the other no longer matches the filter.
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: 'approved',
        startsAt: { $gt: new Date() },
        $expr: { $lt: ['$registrationCount', '$capacity'] },
      },
      { $inc: { registrationCount: 1 } },
      { session }
    );
    if (!event) throw getRefusal(await Event.findById(eventId).session(session));

    // The model adds the ticket code. The unique index blocks a double click.
    const [created] = await Registration.create([{ event: eventId, student }], { session });
    return created;
  });

  res.status(201).json({ success: true, registration });
};

export const getMyRegistrations = async (req, res) => {
  const registrations = await Registration.find({ student: req.user._id })
    .select('-certificateId')
    .sort({ createdAt: -1 })
    .populate('event', 'title category venue startsAt status');
  res.json({ success: true, registrations });
};

export const cancelRegistration = async (req, res) => {
  const registration = await Registration.findOne({ _id: req.params.id, student: req.user._id });
  if (!registration) throw new ApiError(404, 'Registration not found');
  if (registration.attended) {
    throw new ApiError(400, 'You cannot cancel after attendance has been marked');
  }

  await mongoose.connection.transaction(async (session) => {
    const event = await Event.findOneAndUpdate(
      { _id: registration.event, startsAt: { $gt: new Date() } },
      { $inc: { registrationCount: -1 } },
      { session }
    );
    if (!event) throw new ApiError(400, 'You cannot cancel after the event has started');

    // Checked again here, in case it was cancelled or marked attended a moment ago.
    const { deletedCount } = await Registration.deleteOne(
      { _id: registration._id, attended: false },
      { session }
    );
    if (deletedCount === 0) {
      throw new ApiError(409, 'This registration can no longer be cancelled');
    }

    await fillFreeSeats(registration.event, session);
  });

  res.json({ success: true, message: 'Registration cancelled' });
};
