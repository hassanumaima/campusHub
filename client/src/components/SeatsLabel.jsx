import { isPast } from '../utils/dates.js';

export default function SeatsLabel({ event }) {
  if (isPast(event.startsAt)) return <span className="text-slate-500">Event has ended</span>;
  if (event.seatsLeft === 0) return <span className="font-medium text-red-700">Full</span>;

  return (
    <span className="font-medium text-green-800">
      {event.seatsLeft} {event.seatsLeft === 1 ? 'seat' : 'seats'} left
    </span>
  );
}
