import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDateTime, isPast } from '../utils/dates.js';
import ConfirmBox from './ConfirmBox.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function MyEventItem({ event, onEdit, onDelete }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const hasStarted = isPast(event.startsAt);

  return (
    <li className="card space-y-4 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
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
            {event.waitlistCount > 0 && `, ${event.waitlistCount} on the waitlist`}
          </p>
          {event.status === 'rejected' && (
            <p className="mt-2 text-sm break-words text-red-700">Reason: {event.rejectionReason}</p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {hasStarted && <span className="mr-1 text-sm text-slate-500">Past event</span>}
          {event.status === 'approved' && (
            <Link to={`/organizer/events/${event._id}/attendance`} className="btn-small">
              Attendance
            </Link>
          )}
          {!hasStarted && (
            <button type="button" onClick={() => onEdit(event)} className="btn-small">
              Edit
            </button>
          )}
          {/* The server refuses to delete events with registrations. */}
          {event.registrationCount === 0 && !isConfirming && (
            <button type="button" onClick={() => setIsConfirming(true)} className="btn-small text-red-700">
              Delete
            </button>
          )}
        </div>
      </div>

      {isConfirming && (
        <ConfirmBox
          question="Delete this event? This cannot be undone."
          confirmLabel="Yes, delete it"
          cancelLabel="Keep event"
          onConfirm={() => onDelete(event)}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
}
