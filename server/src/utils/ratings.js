import { Registration } from '../models/Registration.js';

const roundToOneDecimal = (number) => Math.round(number * 10) / 10;

// The average rating of these events together. average is null when nobody has rated them.
export const summarize = (groups) => {
  const count = groups.reduce((sum, group) => sum + group.count, 0);
  const total = groups.reduce((sum, group) => sum + group.total, 0);
  return { average: count > 0 ? roundToOneDecimal(total / count) : null, count };
};

// One { _id: eventId, count, total } for each event with ratings.
// attended: true hides feedback when the attendance was undone.
export const groupRatings = (eventIds) =>
  Registration.aggregate([
    { $match: { event: { $in: eventIds }, attended: true, rating: { $gte: 1 } } },
    { $group: { _id: '$event', count: { $sum: 1 }, total: { $sum: '$rating' } } },
  ]);
