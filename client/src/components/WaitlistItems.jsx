import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { formatDateTime } from '../utils/dates.js';
import Alert from './Alert.jsx';
import EmptyState from './EmptyState.jsx';
import Skeleton from './Skeleton.jsx';

// The Waitlist tab of the student dashboard.
export default function WaitlistItems() {
  const { data, error, isLoading } = useFetch('/waitlist/mine');

  if (isLoading) return <Skeleton layout="list" />;
  if (error) return <Alert>{error}</Alert>;
  if (data.waitlist.length === 0) {
    return <EmptyState title="You are not waiting for a seat" text="When an event is full, you can join the waitlist on its page." />;
  }

  return (
    <ul className="space-y-4">
      {data.waitlist.map(({ _id, event, position }) => (
        <li key={_id} className="card flex items-center justify-between gap-5 p-5">
          <div className="min-w-0">
            <h3 className="font-semibold break-words text-slate-900">
              {/* Unapproved events are hidden from students, so there is no page to link to. */}
              {event.status === 'approved' ? (
                <Link to={`/events/${event._id}`} className="hover:underline">
                  {event.title}
                </Link>
              ) : (
                event.title
              )}
            </h3>
            <p className="mt-1 text-sm break-words text-slate-600">
              {formatDateTime(event.startsAt)}, {event.venue}
            </p>
            {event.status !== 'approved' && (
              <p className="mt-2 text-sm text-amber-800">
                The organizer changed this event. Free seats are given out once it is approved again.
              </p>
            )}
          </div>
          <p className="shrink-0 text-center text-sm text-slate-600">
            Your place
            <span className="block text-3xl font-extrabold text-primary-700">{position}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
