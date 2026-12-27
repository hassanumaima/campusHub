import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { groupRatings, summarize } from '../utils/ratings.js';

const findApprovedEvent = async (id) => {
  const event = await Event.findOne({ _id: id, status: 'approved' });
  if (!event) throw new ApiError(404, 'Event not found');
  return event;
};

export const getFeedback = async (req, res) => {
  const event = await findApprovedEvent(req.params.id);

  const [ratings, withComment, own] = await Promise.all([
    groupRatings([event._id]),
    Registration.find({ event: event._id, attended: true, comment: { $gt: '' } })
      .sort({ ratedAt: -1 })
      .limit(50)
      .populate('student', 'name'),
    req.user && Registration.findOne({ event: event._id, student: req.user._id, attended: true }),
  ]);

  res.json({
    success: true,
    ...summarize(ratings),
    // First names only, and no ids that could identify the student.
    comments: withComment.map(({ student, rating, comment, ratedAt }) => ({
      firstName: student.name.split(' ')[0],
      rating,
      comment,
      ratedAt,
    })),
    // null means that this visitor may not give feedback.
    mine: own && event.startsAt <= new Date() ? { rating: own.rating ?? null, comment: own.comment } : null,
  });
};

// Creates the feedback, or replaces it if the student has already given some.
export const saveFeedback = async (req, res) => {
  const { rating, comment = '' } = req.body ?? {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    const message = 'Please choose a rating from 1 to 5';
    throw new ApiError(400, message, { rating: message });
  }

  const event = await findApprovedEvent(req.params.id);
  if (event.startsAt > new Date()) {
    throw new ApiError(400, 'You can give feedback once the event has started');
  }

  // Feedback lives on the registration, so there can only be one per student and event.
  const registration = await Registration.findOneAndUpdate(
    { event: event._id, student: req.user._id, attended: true },
    { rating, comment, ratedAt: new Date() },
    { runValidators: true }
  );
  if (!registration) {
    throw new ApiError(403, 'Only students who attended this event can give feedback');
  }

  res.json({ success: true, message: 'Thank you for your feedback' });
};
