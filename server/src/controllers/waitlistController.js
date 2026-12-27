import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { WaitlistEntry } from '../models/WaitlistEntry.js';
import { ApiError } from '../utils/ApiError.js';
import { getPosition } from '../utils/waitlist.js';

// Explains why the student cannot join.
const getRefusal = (event) => {
  if (!event || event.status !== 'approved') return new ApiError(404, 'Event not found');
  if (event.startsAt <= new Date()) return new ApiError(400, 'This event has already started');
  return new ApiError(409, 'This event has free seats, so you can register now');
};

export const joinWaitlist = async (req, res) => {
  const eventId = req.params.id;
  const student = req.user._id;

  const entry = await mongoose.connection.transaction(async (session) => {
    // Changing the event first makes simultaneous requests for it wait for each other. So a seat cannot
    // become free between this check and joining.
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: 'approved',
        startsAt: { $gt: new Date() },
        $expr: { $gte: ['$registrationCount', '$capacity'] },
      },
      { $inc: { waitlistCount: 1 } },
      { session }
    );
    if (!event) throw getRefusal(await Event.findById(eventId).session(session));

    const own = { event: eventId, student };
    if (await Registration.exists(own).session(session)) {
      throw new ApiError(409, 'You are already registered for this event');
    }
    if (await WaitlistEntry.exists(own).session(session)) {
      throw new ApiError(409, 'You are already on the waitlist for this event');
    }
    const [created] = await WaitlistEntry.create([own], { session });
    return created;
  });

  res.status(201).json({ success: true, position: await getPosition(entry) });
};

export const leaveWaitlist = async (req, res) => {
  await mongoose.connection.transaction(async (session) => {
    const { deletedCount } = await WaitlistEntry.deleteOne(
      { event: req.params.id, student: req.user._id },
      { session }
    );
    if (deletedCount === 0) throw new ApiError(404, 'You are not on the waitlist for this event');
    await Event.updateOne({ _id: req.params.id }, { $inc: { waitlistCount: -1 } }, { session });
  });

  res.json({ success: true, message: 'You left the waitlist' });
};

export const getMyWaitlist = async (req, res) => {
  const entries = await WaitlistEntry.find({ student: req.user._id }).populate(
    'event',
    'title venue startsAt status'
  );

  // Nobody gets a seat after the start, so those entries are no longer interesting.
  const waiting = entries.filter(({ event }) => event.startsAt > new Date());
  const waitlist = await Promise.all(
    waiting.map(async (entry) => ({
      _id: entry._id,
      event: entry.event,
      position: await getPosition({ ...entry.toObject(), event: entry.event._id }),
    }))
  );
  res.json({ success: true, waitlist });
};
