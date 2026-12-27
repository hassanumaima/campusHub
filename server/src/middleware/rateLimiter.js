import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';

const MINUTE = 60 * 1000;

const tooManyRequests = (req, res, next) => {
  next(new ApiError(429, 'Too many attempts. Please try again later'));
};

// Only failed logins count, because many students can share one campus IP address.
export const loginLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
  handler: tooManyRequests,
});

export const registerLimiter = rateLimit({
  windowMs: 60 * MINUTE,
  limit: 20,
  handler: tooManyRequests,
});

export const verifyLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  limit: 60,
  handler: tooManyRequests,
});
