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
  },
  { timestamps: true }
);

// A student can register for an event only once.
registrationSchema.index({ event: 1, student: 1 }, { unique: true });

export const Registration = mongoose.model('Registration', registrationSchema);
