import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const COOKIE_NAME = 'token';
const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60;
const isProduction = env.nodeEnv === 'production';

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read the cookie
  secure: isProduction, // HTTPS only (localhost has no HTTPS)
  sameSite: isProduction ? 'strict' : 'lax', // not sent with requests made by other sites
};

export const setAuthCookie = (res, user) => {
  const token = jwt.sign({ userId: user._id }, env.jwtSecret, {
    expiresIn: SEVEN_DAYS_IN_SECONDS,
  });

  // JWT expiry is in seconds, cookie maxAge is in milliseconds.
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SEVEN_DAYS_IN_SECONDS * 1000 });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
};
