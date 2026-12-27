import { Event } from '../models/Event.js';
import { ApiError } from './ApiError.js';

// Loads an event and makes sure it belongs to this organizer.
export const findOwnEvent = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');
  if (!event.organizer.equals(user._id)) {
    throw new ApiError(403, 'You can only manage your own events');
  }
  return event;
};
