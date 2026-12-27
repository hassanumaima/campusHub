import mongoose from 'mongoose';
import { generateTicketCode } from '../utils/codes.js';

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student is required'],
    },
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      default: generateTicketCode,
    },
    attended: {
      type: Boolean,
      default: false,
    },
    attendedAt: {
      type: Date,
      default: null,
    },
    // Created when attendance is first marked. sparse: the unique index skips registrations without one.
    certificateId: {
      type: String,
      unique: true,
      sparse: true,
    },
    // true when the student got this seat from the waitlist.
    fromWaitlist: {
      type: Boolean,
      default: false,
    },
    // Feedback, only for attended students. ratedAt is the time of the last change.
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      cast: 'Comment must be text',
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
      default: '',
    },
    ratedAt: Date,
  },
  { timestamps: true }
);

// A student can register for an event only once.
registrationSchema.index({ event: 1, student: 1 }, { unique: true });

export const Registration = mongoose.model('Registration', registrationSchema);
