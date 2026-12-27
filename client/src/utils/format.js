// The server sends null when there is nothing to measure yet.
export const formatPercent = (rate) => (rate === null ? '-' : `${rate}%`);
