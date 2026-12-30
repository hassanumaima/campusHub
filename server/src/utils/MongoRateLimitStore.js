import { RateLimit } from '../models/RateLimit.js';

// Keeps the counts of express-rate-limit in MongoDB. On Netlify several copies of the server can run at
// once and stop at any time, so counts in memory would be wrong.
// The methods are the ones express-rate-limit asks for:
// https://express-rate-limit.mintlify.app/guides/creating-a-store
export class MongoRateLimitStore {
  constructor(prefix) {
    this.prefix = prefix; // keeps the counts of different limits apart
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  toId(key) {
    return `${this.prefix}:${key}`;
  }

  // Counts a request. It is one atomic step, so simultaneous requests are all counted.
  async increment(key) {
    const now = new Date();
    // MongoDB deletes expired documents only once a minute, so an old one may still be there.
    const isRunning = { $gt: ['$resetTime', now] };

    const { hits, resetTime } = await RateLimit.findOneAndUpdate(
      { _id: this.toId(key) },
      [
        {
          $set: {
            hits: { $cond: [isRunning, { $add: ['$hits', 1] }, 1] },
            resetTime: { $cond: [isRunning, '$resetTime', new Date(now.getTime() + this.windowMs)] },
          },
        },
      ],
      { upsert: true, returnDocument: 'after', updatePipeline: true }
    );
    return { totalHits: hits, resetTime };
  }

  async decrement(key) {
    await RateLimit.updateOne({ _id: this.toId(key), hits: { $gt: 0 } }, { $inc: { hits: -1 } });
  }

  async resetKey(key) {
    await RateLimit.deleteOne({ _id: this.toId(key) });
  }
}
