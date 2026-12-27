import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

// Rejects malformed ids in the URL before they reach the database.
// Use it on routes where every URL parameter is a database id.
export const validateId = (req, res, next) => {
  const allValid = Object.values(req.params).every((id) => mongoose.isObjectIdOrHexString(id));
  if (!allValid) throw new ApiError(400, 'Invalid id');
  next();
};
