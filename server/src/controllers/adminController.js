import { User, USER_ROLES } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export const createOrganizer = async (req, res) => {
  const { name, email, password, society } = req.body;
  const user = await User.create({ name, email, password, society, role: 'organizer' });

  res.status(201).json({ success: true, user });
};

export const getUsers = async (req, res) => {
  const { role } = req.query;
  if (role && !USER_ROLES.includes(role)) {
    throw new ApiError(400, `Role must be one of: ${USER_ROLES.join(', ')}`);
  }

  const users = await User.find(role ? { role } : {}).sort({ createdAt: -1 });
  res.json({ success: true, users });
};
