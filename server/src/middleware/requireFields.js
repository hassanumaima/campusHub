import { ApiError } from '../utils/ApiError.js';

// Checks that each field is non-empty text. Accepting only strings also blocks
// NoSQL injection, such as { "email": { "$gt": "" } }.
// Detailed rules (email format, lengths) are in the Mongoose models.
export const requireFields = (...fields) => (req, res, next) => {
  const invalid = fields.filter((field) => {
    const value = req.body?.[field];
    return typeof value !== 'string' || value.trim() === '';
  });

  if (invalid.length > 0) {
    const errors = Object.fromEntries(invalid.map((field) => [field, 'Please fill in this field']));
    throw new ApiError(400, `Please provide: ${invalid.join(', ')}`, errors);
  }
  next();
};
