// Express treats a middleware with four parameters as an error handler.
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;
  let errors = err.errors; // one message per field, so forms can show it under the right input

  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.fromEntries(Object.values(err.errors).map((e) => [e.path, e.message]));
    message = Object.values(errors).join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    // MongoDB duplicate key error, raised by unique indexes
    statusCode = 409;
    if (err.keyValue.student) {
      message = 'You are already registered for this event';
    } else {
      const field = Object.keys(err.keyValue)[0];
      message = `This ${field} is already in use`;
      errors = { [field]: message };
    }
  }

  // Log unexpected errors, but do not reveal their details to the client.
  if (statusCode === 500) {
    console.error(err);
    message = 'Something went wrong on the server';
    errors = undefined;
  }

  res.status(statusCode).json({ success: false, message, errors });
};
