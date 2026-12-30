import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';
import { MongoRateLimitStore } from '../utils/MongoRateLimitStore.js';

const MINUTE = 60 * 1000;

const createLimiter = (store, minutes, limit) =>
  rateLimit({
    windowMs: minutes * MINUTE,
    limit,
    store,
    // req.ip never comes from the X-Forwarded-For header here, so the warning about it does not apply.
    validate: { xForwardedForHeader: false },
    handler: (req, res, next) => {
      next(new ApiError(429, 'Too many attempts. Please try again later'));
    },
  });

const loginStore = new MongoRateLimitStore('login');

export const loginLimiter = createLimiter(loginStore, 15, 10);
export const registerLimiter = createLimiter(new MongoRateLimitStore('register'), 60, 20);
export const verifyLimiter = createLimiter(new MongoRateLimitStore('verify'), 15, 60);

// Only failed logins count, because many students can share one campus IP address. The library's
// skipSuccessfulRequests works after the reply, when Netlify may already have paused the function.
export const uncountLogin = (req) => loginStore.decrement(req.rateLimit.key);
