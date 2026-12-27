export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

// <input type="datetime-local"> needs local time as "YYYY-MM-DDTHH:mm", but toISOString() gives UTC.
export const toInputValue = (date) => {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 16);
};

export const isPast = (date) => new Date(date) <= new Date();
