import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { WaitlistEntry } from '../models/WaitlistEntry.js';

// First come, first served. _id breaks ties.
const FIRST_IN_LINE = { createdAt: 1, _id: 1 };

// Gives free seats to the first students in line. Call it inside the transaction that freed the seats and
// after that transaction has changed the event. Then nobody else can take a seat in between.
export const fillFreeSeats = async (eventId, session) => {
  const event = await Event.findOne({
    _id: eventId,
    status: 'approved',
    startsAt: { $gt: new Date() },
  }).session(session);
  if (!event || event.seatsLeft <= 0) return;

  const entries = await WaitlistEntry.find({ event: eventId })
    .sort(FIRST_IN_LINE)
    .limit(event.seatsLeft)
    .session(session);
  if (entries.length === 0) return;

  await Registration.insertMany(
    entries.map(({ student }) => ({ event: eventId, student, fromWaitlist: true })),
    { session }
  );
  await WaitlistEntry.deleteMany({ _id: { $in: entries.map(({ _id }) => _id) } }, { session });
  await Event.updateOne(
    { _id: eventId },
    { $inc: { registrationCount: entries.length, waitlistCount: -entries.length } },
    { session }
  );
};

// 1 means next in line.
export const getPosition = async ({ _id, event, createdAt }) => {
  const ahead = await WaitlistEntry.countDocuments({
    event,
    $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }],
  });
  return ahead + 1;
};
