import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { formatDateTime, isPast } from '../utils/dates.js';
import Alert from './Alert.jsx';

const statusNotes = {
  pending: 'The organizer changed this event. Waiting for re-approval, your seat is kept.',
  rejected: 'The organizer changed this event and the new version was not approved.',
};

export default function RegistrationItem({ registration, onCancelled }) {
  const { event, ticketCode, attended } = registration;
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCancel = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      await api.delete(`/registrations/${registration._id}`);
      onCancelled(`Your registration for "${event.title}" was cancelled.`);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  const hasStarted = isPast(event.startsAt);

  return (
    <li className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
        <div className="shrink-0 text-sm text-slate-500 sm:text-center">
          {!hasStarted && (
            <QRCodeSVG value={ticketCode} size={112} title={`QR code for ticket ${ticketCode}`} className="mb-2 sm:mx-auto" />
          )}
          Ticket code
          <span className="block font-mono text-base font-semibold text-slate-900">{ticketCode}</span>
        </div>
      </div>

      {!hasStarted && statusNotes[event.status] && (
        <p className="text-sm text-amber-800">{statusNotes[event.status]}</p>
      )}
      {error && <Alert>{error}</Alert>}

      {hasStarted && (
        <p className={`text-sm font-medium ${attended ? 'text-green-800' : 'text-slate-500'}`}>
          {attended ? 'Attended' : 'Not marked as attended'}
        </p>
      )}
      {hasStarted && attended && (
        <Link to={`/student/certificates/${registration._id}`} className="btn-small inline-block">
          View certificate
        </Link>
      )}
      {!hasStarted && attended && (
        <p className="text-sm font-medium text-green-800">
          Attendance marked. Your certificate will be available once the event starts.
        </p>
      )}

      {!hasStarted && !attended && !isConfirming && (
        <button type="button" onClick={() => setIsConfirming(true)} className="btn-small text-red-700">
          Cancel registration
        </button>
      )}

      {isConfirming && (
        <div className="rounded-md bg-slate-50 p-3">
          <p className="text-sm">Give up your seat? You will lose this ticket code.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={isSubmitting} onClick={handleCancel} className="btn-small text-red-700">
              {isSubmitting ? 'Cancelling...' : 'Yes, cancel it'}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsConfirming(false)}
              className="btn-small"
            >
              Keep my seat
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
