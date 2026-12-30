import mongoose from 'mongoose';

// How often one IP address has used a limited route. Only used by utils/MongoRateLimitStore.
const rateLimitSchema = new mongoose.Schema({
  _id: String, // the name of the limit and the IP address
  hits: { type: Number, required: true },
  resetTime: { type: Date, required: true },
});

// MongoDB deletes each document soon after its resetTime.
rateLimitSchema.index({ resetTime: 1 }, { expireAfterSeconds: 0 });

export const RateLimit = mongoose.model('RateLimit', rateLimitSchema);
