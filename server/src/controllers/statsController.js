import { User, USER_ROLES } from '../models/User.js';
import { Event, EVENT_CATEGORIES, EVENT_STATUSES } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { groupRatings, summarize } from '../utils/ratings.js';

// null means there is nothing to measure yet, which is different from 0%.
const toPercent = (part, total) => (total > 0 ? Math.round((part / total) * 100) : null);

// Turns [{ _id: 'student', total: 5 }] into { student: 5, organizer: 0, admin: 0 }.
const toTotals = (groups, keys) =>
  Object.fromEntries(keys.map((key) => [key, groups.find(({ _id }) => _id === key)?.total ?? 0]));

const sum = (items, field) => items.reduce((total, item) => total + item[field], 0);

// Number of attended students for each of these events, as { eventId: count }.
const countAttended = async (events) => {
  const groups = await Registration.aggregate([
    { $match: { event: { $in: events.map(({ _id }) => _id) }, attended: true } },
    { $group: { _id: '$event', total: { $sum: 1 } } },
  ]);
  return Object.fromEntries(groups.map(({ _id, total }) => [_id, total]));
};

// Attendance rate = attended / registered, only for approved events that have started.
const getAttendance = async (events) => {
  const started = events.filter(
    ({ status, startsAt }) => status === 'approved' && startsAt <= new Date()
  );
  const attendedByEvent = await countAttended(started);
  const perEvent = started.map(({ _id, registrationCount }) => ({
    eventId: String(_id),
    registered: registrationCount,
    attended: attendedByEvent[_id] ?? 0,
  }));

  const registered = sum(perEvent, 'registered');
  const attended = sum(perEvent, 'attended');
  return { registered, attended, rate: toPercent(attended, registered), perEvent };
};

export const getAdminStats = async (req, res) => {
  const [usersByRole, eventsByStatus, byCategory, events] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', total: { $sum: 1 } } }]),
    Event.aggregate([{ $group: { _id: '$status', total: { $sum: 1 } } }]),
    Event.aggregate([{ $group: { _id: '$category', total: { $sum: '$registrationCount' } } }]),
    Event.find().sort({ registrationCount: -1, title: 1 }),
  ]);
  const { registered, attended, rate } = await getAttendance(events);
  const categoryTotals = toTotals(byCategory, EVENT_CATEGORIES);

  res.json({
    success: true,
    stats: {
      users: toTotals(usersByRole, USER_ROLES),
      events: toTotals(eventsByStatus, EVENT_STATUSES),
      registrations: sum(events, 'registrationCount'),
      attendance: { registered, attended, rate },
      byCategory: EVENT_CATEGORIES.map((category) => ({
        category,
        registrations: categoryTotals[category],
      })).sort((a, b) => b.registrations - a.registrations),
      topEvents: events
        .filter(({ registrationCount }) => registrationCount > 0)
        .slice(0, 5)
        .map(({ _id, title, registrationCount }) => ({
          _id,
          title,
          registrations: registrationCount,
        })),
    },
  });
};

export const getMyStats = async (req, res) => {
  // An approved event that was edited is pending again, but it keeps its registrations.
  const events = await Event.find({
    organizer: req.user._id,
    $or: [{ status: 'approved' }, { registrationCount: { $gt: 0 } }],
  }).sort({ startsAt: -1 });
  const [{ registered, attended, rate, perEvent }, ratings] = await Promise.all([
    getAttendance(events),
    groupRatings(events.map(({ _id }) => _id)),
  ]);

  const capacity = sum(events, 'capacity');
  const registrations = sum(events, 'registrationCount');

  res.json({
    success: true,
    stats: {
      registrations,
      attendance: { registered, attended, rate },
      rating: summarize(ratings),
      seats: { capacity, filled: toPercent(registrations, capacity) },
      events: events.map((event) => {
        const attendance = perEvent.find(({ eventId }) => eventId === String(event._id));
        return {
          _id: event._id,
          title: event.title,
          startsAt: event.startsAt,
          registrations: event.registrationCount,
          capacity: event.capacity,
          seatsFilled: toPercent(event.registrationCount, event.capacity),
          attended: attendance?.attended ?? null,
          waitlistCount: event.waitlistCount,
          rating: summarize(ratings.filter(({ _id }) => _id.equals(event._id))),
          attendanceRate: attendance ? toPercent(attendance.attended, attendance.registered) : null,
        };
      }),
    },
  });
};
