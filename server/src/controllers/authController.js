import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { uncountLogin } from '../middleware/rateLimiter.js';
import { setAuthCookie, clearAuthCookie } from '../utils/authCookie.js';

export const register = async (req, res) => {
  // Pick only the allowed fields, so a role sent by the client is ignored.
  const { name, email, password, rollNumber } = req.body;
  const user = await User.create({ name, email, password, rollNumber, role: 'student' });

  setAuthCookie(res, user);
  res.status(201).json({ success: true, user });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  // Same message in both cases, so nobody can tell which emails have accounts.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  await Promise.all([user.populate('society', 'name'), uncountLogin(req)]);
  setAuthCookie(res, user);
  res.json({ success: true, user });
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out' });
};

// Visitors get user: null instead of a 401, because not being logged in is not an error here.
export const getMe = async (req, res) => {
  await req.user?.populate('society', 'name');
  res.json({ success: true, user: req.user ?? null });
};
