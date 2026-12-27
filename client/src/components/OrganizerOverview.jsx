import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { formatDateTime } from '../utils/dates.js';
import { formatPercent } from '../utils/format.js';
import Alert from './Alert.jsx';
import Bar from './Bar.jsx';
import EmptyState from './EmptyState.jsx';
import Skeleton from './Skeleton.jsx';
import StatCard from './StatCard.jsx';

export default function OrganizerOverview() {
  const { data, error, isLoading } = useFetch('/events/mine/stats');

  if (isLoading) return <Skeleton layout="stats" />;
  if (error) return <Alert>{error}</Alert>;

  const { registrations, attendance, seats, events } = data.stats;

  if (events.length === 0) {
    return (
      <EmptyState title="No numbers yet" text="Registrations and attendance appear here once an event is approved.">
        <Link to="?tab=events" className="btn-primary">
          Go to my events
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registrations" value={registrations} detail="For all your events" />
        <StatCard
          label="Attendance rate"
          value={formatPercent(attendance.rate)}
          detail={`${attendance.attended} of ${attendance.registered} attended past events`}
        />
        <StatCard
          label="Seats filled"
          value={formatPercent(seats.filled)}
          detail={`${registrations} of ${seats.capacity} seats`}
        />
      </div>

      <section>
        <h2 className="section-title">Results per event</h2>
        <ul className="card mt-4 divide-y divide-slate-200">
          {events.map((event) => (
            <li key={event._id} className="grid gap-x-8 gap-y-3 p-5 sm:grid-cols-[1fr_14rem_9rem] sm:items-center">
              <div className="min-w-0">
                <h3 className="font-semibold break-words text-slate-900">{event.title}</h3>
                <p className="mt-0.5 text-sm text-slate-600">{formatDateTime(event.startsAt)}</p>
              </div>
              <div>
                <p className="mb-1.5 flex justify-between gap-3 text-sm text-slate-600">
                  <span>
                    {event.registrations} of {event.capacity} seats filled
                  </span>
                  <span className="font-semibold text-slate-900">{formatPercent(event.seatsFilled)}</span>
                </p>
                <Bar percent={event.seatsFilled} />
              </div>
              <p className="text-sm text-slate-600">
                {event.attendanceRate === null ? (
                  event.attended === null ? 'Not started yet' : 'No registrations'
                ) : (
                  <>
                    <span className="font-semibold text-slate-900">{event.attendanceRate}% attended</span>
                    <br />
                    {event.attended} of {event.registrations} students
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
