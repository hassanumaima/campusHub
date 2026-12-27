import { isPast } from '../utils/dates.js';

export default function SeatsLabel({ event }) {
  if (isPast(event.startsAt)) return <span className="text-muted">Event has ended</span>;
  if (event.seatsLeft === 0) return <span className="font-medium text-danger">Full</span>;

  return (
    <span className="font-medium text-success">
      {event.seatsLeft} {event.seatsLeft === 1 ? 'seat' : 'seats'} left
    </span>
  );
}
