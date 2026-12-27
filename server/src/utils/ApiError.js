// An error with an HTTP status code, so controllers can write:
//   throw new ApiError(404, 'Event not found')
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
