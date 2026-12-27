import { Link } from 'react-router-dom';
import { formatDateTime, isPast } from '../utils/dates.js';
import Bar from './Bar.jsx';
import EventPoster from './EventPoster.jsx';
import Icon from './Icon.jsx';
import SeatsLabel from './SeatsLabel.jsx';

// The hover effects are plain CSS transitions: the card lifts and its poster zooms in.
export default function EventCard({ event }) {
  return (
    <Link to={`/events/${event._id}`} className="group card card-lift flex h-full flex-col overflow-hidden">
      <div className="relative overflow-hidden">
        <EventPoster
          event={event}
          className="h-44 transition-transform duration-300 ease-out motion-safe:group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm">
          {event.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg leading-snug font-bold break-words text-slate-900 transition-colors group-hover:text-primary-700">
          {event.title}
        </h3>
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
          <Icon name="calendar" className="size-4 text-primary-600" />
          {formatDateTime(event.startsAt)}
        </p>
        <p className="mt-1.5 flex items-start gap-2 text-sm text-slate-600">
          <Icon name="pin" className="mt-0.5 size-4 text-primary-600" />
          <span className="min-w-0 break-words">{event.venue}</span>
        </p>
        <div className="mt-auto grid gap-2 pt-5 text-sm">
          <SeatsLabel event={event} />
          {/* The bar shows the free seats, so it is short when an event is almost full. */}
          {!isPast(event.startsAt) && <Bar percent={(event.seatsLeft / event.capacity) * 100} delay={200} />}
        </div>
      </div>
    </Link>
  );
}
