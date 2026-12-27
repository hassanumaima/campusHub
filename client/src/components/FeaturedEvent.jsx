import { Link } from 'react-router-dom';
import { formatDateTime } from '../utils/dates.js';
import EventPoster from './EventPoster.jsx';
import SeatsLabel from './SeatsLabel.jsx';

const notch = 'absolute top-0 size-6 -translate-y-1/2 rounded-full border border-slate-200 bg-slate-50';

// The next event on the Home page, drawn as a ticket with a tear-off line.
export default function FeaturedEvent({ event }) {
  return (
    <article className="card overflow-hidden shadow-lg">
      <EventPoster event={event} className="h-44 sm:h-52" />
      <div className="relative border-t-2 border-dashed border-slate-300 p-6">
        <span aria-hidden="true" className={`${notch} -left-3`} />
        <span aria-hidden="true" className={`${notch} -right-3`} />

        <p className="text-sm font-medium text-primary-700">Next up, {formatDateTime(event.startsAt)}</p>
        <h2 className="mt-1 text-2xl font-bold break-words text-slate-900">{event.title}</h2>
        <p className="mt-1 break-words text-slate-600">
          {event.venue}, with {event.organizer?.society}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <SeatsLabel event={event} />
          <Link to={`/events/${event._id}`} className="btn-primary">
            See details
          </Link>
        </div>
      </div>
    </article>
  );
}
