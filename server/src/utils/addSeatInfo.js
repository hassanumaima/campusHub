import { Registration } from '../models/Registration.js';

// Adds registrationCount, seatsLeft and isRegistrationOpen to each event.
// One grouped query counts every event, instead of one query per event.
export const addSeatInfo = async (events) => {
  const counts = await Registration.aggregate([
    { $match: { event: { $in: events.map((event) => event._id) } } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const countByEvent = new Map(counts.map(({ _id, count }) => [_id.toString(), count]));

  return events.map((event) => {
    const registrationCount = countByEvent.get(event._id.toString()) || 0;
    const seatsLeft = Math.max(event.capacity - registrationCount, 0);

    return {
      ...event.toObject(),
      registrationCount,
      seatsLeft,
      isRegistrationOpen:
        event.status === 'approved' && event.startsAt > new Date() && seatsLeft > 0,
    };
  });
};
