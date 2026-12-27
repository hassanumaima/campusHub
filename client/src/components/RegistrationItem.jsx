import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDateTime, isPast } from '../utils/dates.js';
import ConfirmBox from './ConfirmBox.jsx';
import SuccessTick from './SuccessTick.jsx';

const statusNotes = {
  pending: 'The organizer changed this event. Waiting for re-approval, your seat is kept.',
  rejected: 'The organizer changed this event and the new version was not approved.',
};

export default function RegistrationItem({ registration, onCancel }) {
  const { event, ticketCode, attended, fromWaitlist, rating } = registration;
  const [isConfirming, setIsConfirming] = useState(false);
  const hasStarted = isPast(event.startsAt);

  return (
    <li className="card flex flex-col gap-5 p-5 sm:flex-row sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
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
        </div>

        {!hasStarted && fromWaitlist && (
          <p className="flex items-center gap-2 rounded-lg bg-primary-700 px-3 py-2 text-sm font-semibold text-white">
            <SuccessTick className="size-5" />
            You got a seat from the waitlist
          </p>
        )}
        {!hasStarted && statusNotes[event.status] && (
          <p className="text-sm text-amber-800">{statusNotes[event.status]}</p>
        )}

        {hasStarted && (
          <p className={`text-sm font-medium ${attended ? 'text-green-800' : 'text-slate-500'}`}>
            {attended ? 'Attended' : 'Not marked as attended'}
          </p>
        )}
        {hasStarted && attended && (
          <div className="flex flex-wrap gap-2">
            <Link to={`/student/certificates/${registration._id}`} className="btn-small">
              View certificate
            </Link>
            <Link to={`/events/${event._id}#feedback`} className="btn-small">
              {rating ? 'Edit feedback' : 'Give feedback'}
            </Link>
          </div>
        )}
        {!hasStarted && attended && (
          <p className="text-sm font-medium text-green-800">
            Attendance marked. Your certificate will be available once the event starts.
          </p>
        )}

        {!hasStarted && !attended && !isConfirming && (
          <button type="button" onClick={() => setIsConfirming(true)} className="btn-small mt-auto text-red-700">
            Cancel registration
          </button>
        )}
        {isConfirming && (
          <ConfirmBox
            question="Give up your seat? You will lose this ticket code."
            confirmLabel="Yes, cancel it"
            cancelLabel="Keep my seat"
            onConfirm={() => onCancel(registration)}
            onClose={() => setIsConfirming(false)}
          />
        )}
      </div>

      <div className="shrink-0 border-t border-dashed border-slate-300 pt-5 text-sm text-slate-500 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5 sm:text-center">
        {!hasStarted && (
          <QRCodeSVG
            value={ticketCode}
            size={112}
            title={`QR code for ticket ${ticketCode}`}
            className="mb-2 sm:mx-auto"
          />
        )}
        Ticket code
        <span className="block font-mono text-base font-semibold text-slate-900">{ticketCode}</span>
      </div>
    </li>
  );
}
