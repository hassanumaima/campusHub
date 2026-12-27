import { Link } from 'react-router-dom';
import { formatDateTime } from '../utils/dates.js';
import Bar from './Bar.jsx';
import EventPoster from './EventPoster.jsx';
import Icon from './Icon.jsx';
import SeatsLabel from './SeatsLabel.jsx';

const notch = 'absolute top-0 size-6 -translate-y-1/2 rounded-full bg-accent-medium';

// The next event on the Home page, drawn as a ticket with a tear-off line.
export default function FeaturedEvent({ event }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-primary-950/20">
      <div className="relative">
        <EventPoster event={event} className="h-44 sm:h-52" />
        <span className="absolute top-4 left-4 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-heading">
          Next up
        </span>
      </div>
      <div className="relative border-t-2 border-dashed border-accent-line p-6">
        <span aria-hidden="true" className={`${notch} -left-3`} />
        <span aria-hidden="true" className={`${notch} -right-3`} />

        <h2 className="text-2xl font-bold tracking-tight break-words text-heading">{event.title}</h2>
        <p className="mt-3 flex items-center gap-2 text-muted">
          <Icon name="calendar" className="size-4 text-accent" />
          {formatDateTime(event.startsAt)}
        </p>
        <p className="mt-1.5 flex items-start gap-2 text-muted">
          <Icon name="pin" className="mt-1 size-4 text-accent" />
          <span className="min-w-0 break-words">
            {event.venue}, with {event.society?.name}
          </span>
        </p>
        <div className="mt-5 flex items-center gap-5">
          <div className="grid flex-1 gap-2 text-sm">
            <SeatsLabel event={event} />
            <Bar percent={(event.seatsLeft / event.capacity) * 100} delay={400} />
          </div>
          <Link to={`/events/${event._id}`} className="btn-primary">
            See details
          </Link>
        </div>
      </div>
    </article>
  );
}
