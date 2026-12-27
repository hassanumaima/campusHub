import mongoose from 'mongoose';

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
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer is required'],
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
  { timestamps: true }
);

// The public listing filters by status and sorts by date.
eventSchema.index({ status: 1, startsAt: 1 });

export const Event = mongoose.model('Event', eventSchema);
