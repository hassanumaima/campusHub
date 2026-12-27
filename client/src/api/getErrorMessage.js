// Turns an Axios error into a message we can show to the user.
export default function getErrorMessage(error) {
  return error.response?.data?.message || 'Could not reach the server. Please try again.';
}
