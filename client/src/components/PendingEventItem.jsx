import { useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { formatDateTime } from '../utils/dates.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

export default function PendingEventItem({ event, onReviewed }) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const review = async (status) => {
    setError('');
    setIsSubmitting(true);

    try {
      await api.patch(`/admin/events/${event._id}/status`, { status, reason });
      onReviewed(`"${event.title}" was ${status}.`);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  const handleReject = (e) => {
    e.preventDefault();
    review('rejected');
  };

  return (
    <li className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
      <div>
        <h3 className="font-semibold break-words text-slate-900">{event.title}</h3>
        <p className="mt-1 text-sm break-words text-slate-600">
          {event.organizer?.society}, by {event.organizer?.name}
        </p>
        <p className="text-sm break-words text-slate-600">
          {event.category}, {formatDateTime(event.startsAt)}, {event.venue}, {event.capacity} seats
        </p>
      </div>
      <p className="break-words whitespace-pre-line">{event.description}</p>

      {error && <Alert>{error}</Alert>}

      {isRejecting ? (
        <form onSubmit={handleReject} className="space-y-3">
          <FormField
            as="textarea"
            rows={2}
            id={`reason-${event._id}`}
            name="reason"
            label="Reason for rejection"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={300}
            hint="The organizer will see this."
          />
          <div className="flex gap-2">
            <button type="submit" disabled={isSubmitting} className="btn-small text-red-700">
              {isSubmitting ? 'Rejecting...' : 'Reject event'}
            </button>
            <button type="button" onClick={() => setIsRejecting(false)} className="btn-small">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => review('approved')}
            className="btn-small text-green-800"
          >
            Approve
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setIsRejecting(true)}
            className="btn-small text-red-700"
          >
            Reject
          </button>
        </div>
      )}
    </li>
  );
}
