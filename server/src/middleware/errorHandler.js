// Express treats a middleware with four parameters as an error handler.
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    // MongoDB duplicate key error, raised by unique indexes
    statusCode = 409;
    message = err.keyValue.student
      ? 'You are already registered for this event'
      : `This ${Object.keys(err.keyValue).join(' and ')} is already in use`;
  }

  // Log unexpected errors, but do not reveal their details to the client.
  if (statusCode === 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }

  res.status(statusCode).json({ success: false, message });
};
