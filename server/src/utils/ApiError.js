// An error with an HTTP status code, thrown on purpose by our own code.
// errors is optional and holds one message per form field: { email: 'Please enter a valid email' }
export class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
