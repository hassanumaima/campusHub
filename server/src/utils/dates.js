// The server may run in any country, so dates in files always name their time zone.
// The Swedish format happens to be "2026-12-30 14:05", which spreadsheets can sort.
export const formatKarachi = (date) =>
  date.toLocaleString('sv-SE', { timeZone: 'Asia/Karachi', dateStyle: 'short', timeStyle: 'short' });
