import mongoose from 'mongoose';

// One student waiting for a seat. createdAt decides the position.
const waitlistEntrySchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// A student can wait for an event only once.
waitlistEntrySchema.index({ event: 1, student: 1 }, { unique: true });

export const WaitlistEntry = mongoose.model('WaitlistEntry', waitlistEntrySchema);
