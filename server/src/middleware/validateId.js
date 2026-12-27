import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

// Rejects a malformed :id before it reaches the database.
export const validateId = (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    throw new ApiError(400, 'Invalid id');
  }
  next();
};
