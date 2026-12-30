// Events take place in Pakistan, so everyone sees Pakistan time, whatever their device is set to.
const TIME_ZONE = 'Asia/Karachi';

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: TIME_ZONE,
  });

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: TIME_ZONE });

// <input type="datetime-local"> needs "YYYY-MM-DDTHH:mm". The Swedish format is the same, with a space.
export const toInputValue = (date) =>
  new Date(date)
    .toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone: TIME_ZONE })
    .replace(' ', 'T');

// The other way round. Pakistan is always 5 hours ahead of UTC and has no daylight saving time.
export const fromInputValue = (value) => new Date(`${value}+05:00`).toISOString();

export const isPast = (date) => new Date(date) <= new Date();
