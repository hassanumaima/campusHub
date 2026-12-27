import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { COOKIE_NAME } from '../utils/authCookie.js';

const verifyToken = (token) => {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Your session is invalid or has expired. Please log in again');
  }
};

const getUserFromCookie = async (req) => {
  const token = req.cookies[COOKIE_NAME];
  if (!token) throw new ApiError(401, 'Please log in to continue');

  const { userId } = verifyToken(token);

  // Load the user on every request, so a deleted user or changed role takes effect at once.
  const user = await User.findById(userId);
  if (!user) throw new ApiError(401, 'This account no longer exists');
  return user;
};

// Requires login. Makes the current user available as req.user.
export const protect = async (req, res, next) => {
  req.user = await getUserFromCookie(req);
  next();
};

// For public routes that show more to some users. Guests continue without req.user.
export const optionalAuth = async (req, res, next) => {
  try {
    req.user = await getUserFromCookie(req);
  } catch (error) {
    if (error.statusCode !== 401) throw error;
  }
  next();
};

// Use after protect, for example: authorize('organizer', 'admin')
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to do this');
  }
  next();
};
