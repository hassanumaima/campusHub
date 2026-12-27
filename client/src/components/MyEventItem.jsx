import { Link } from 'react-router-dom';
import { formatDateTime, isPast } from '../utils/dates.js';
import StatusBadge from './StatusBadge.jsx';

export default function MyEventItem({ event, onEdit, onDelete }) {
  const hasStarted = isPast(event.startsAt);

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold break-words text-slate-900">{event.title}</h3>
          <StatusBadge status={event.status} />
        </div>
        <p className="mt-1 text-sm break-words text-slate-600">
          {formatDateTime(event.startsAt)}, {event.venue}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {event.registrationCount} of {event.capacity} seats taken
        </p>
        {event.status === 'rejected' && (
          <p className="mt-2 text-sm break-words text-red-700">Reason: {event.rejectionReason}</p>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {event.status === 'approved' && (
          <Link to={`/organizer/events/${event._id}/attendance`} className="btn-small">
            Attendance
          </Link>
        )}
        {hasStarted ? (
          <span className="text-sm text-slate-500">Past event</span>
        ) : (
          <button type="button" onClick={() => onEdit(event)} className="btn-small">
            Edit
          </button>
        )}
        <button type="button" onClick={() => onDelete(event)} className="btn-small text-red-700">
          Delete
        </button>
      </div>
    </li>
  );
}
