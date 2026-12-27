import { Link } from 'react-router-dom';
import { formatDateTime } from '../utils/dates.js';
import EventPoster from './EventPoster.jsx';
import SeatsLabel from './SeatsLabel.jsx';

export default function EventCard({ event }) {
  return (
    <Link
      to={`/events/${event._id}`}
      className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow hover:shadow-md"
    >
      <EventPoster event={event} className="h-40" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm text-slate-500">{event.category}</p>
        <h3 className="mt-1 font-semibold break-words text-slate-900">{event.title}</h3>
        <p className="mt-2 text-sm text-slate-600">{formatDateTime(event.startsAt)}</p>
        <p className="text-sm break-words text-slate-600">{event.venue}</p>
        <p className="mt-auto pt-3 text-sm">
          <SeatsLabel event={event} />
        </p>
      </div>
    </Link>
  );
}
