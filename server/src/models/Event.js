import mongoose from 'mongoose';
import { isWebLink } from '../utils/isWebLink.js';

export const EVENT_CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Social'];
export const EVENT_STATUSES = ['pending', 'approved', 'rejected'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: EVENT_CATEGORIES, message: '{VALUE} is not a valid category' },
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [120, 'Venue cannot exceed 120 characters'],
    },
    startsAt: {
      type: Date,
      required: [true, 'Start date and time is required'],
    },
    capacity: {
      type: Number,
      cast: 'Capacity must be a number',
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [100000, 'Capacity cannot exceed 100000'],
      validate: { validator: Number.isInteger, message: 'Capacity must be a whole number' },
    },
    // Changed only together with a Registration, see registrationController.
    registrationCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Changed only together with a WaitlistEntry, see waitlistController and utils/waitlist.
    waitlistCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    posterUrl: {
      type: String,
      cast: 'Poster link must be text',
      trim: true,
      maxlength: [500, 'Poster link cannot exceed 500 characters'],
      validate: { validator: isWebLink, message: 'Poster link must start with http:// or https://' },
      default: '',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer is required'],
    },
    // Copied from the organizer when the event is created. It stays if the organizer changes society later.
    society: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Society',
      required: [true, 'Society is required'],
    },
    status: {
      type: String,
      enum: { values: EVENT_STATUSES, message: '{VALUE} is not a valid status' },
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [300, 'Reason cannot exceed 300 characters'],
      default: '',
    },
  },
  { timestamps: true, id: false, toJSON: { virtuals: true } }
);

// Virtuals are calculated when an event is sent as JSON. They are not stored.
eventSchema.virtual('seatsLeft').get(function () {
  return this.capacity - this.registrationCount;
});

eventSchema.virtual('isRegistrationOpen').get(function () {
  return this.status === 'approved' && this.startsAt > new Date() && this.seatsLeft > 0;
});

// The public listing filters by status and sorts by date.
eventSchema.index({ status: 1, startsAt: 1 });
eventSchema.index({ society: 1, startsAt: 1 });

export const Event = mongoose.model('Event', eventSchema);
