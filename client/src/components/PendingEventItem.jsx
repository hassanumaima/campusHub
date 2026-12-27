import { useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import useForm from '../hooks/useForm.js';
import { formatDateTime } from '../utils/dates.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

export default function PendingEventItem({ event, onReviewed }) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [approveError, setApproveError] = useState('');
  const [isApproving, setIsApproving] = useState(false);

  const review = async (body) => {
    await api.patch(`/admin/events/${event._id}/status`, body);
    onReviewed(`"${event.title}" was ${body.status}.`);
  };

  const { field, formError, isSubmitting, handleSubmit } = useForm({ reason: '' }, ({ reason }) =>
    review({ status: 'rejected', reason })
  );

  const handleApprove = async () => {
    setApproveError('');
    setIsApproving(true);
    try {
      await review({ status: 'approved' });
    } catch (err) {
      setApproveError(getErrorMessage(err));
      setIsApproving(false);
    }
  };

  const error = approveError || formError;

  return (
    <li className="space-y-3 card p-5">
      <div>
        <h3 className="font-semibold break-words text-slate-900">{event.title}</h3>
        <p className="mt-1 text-sm break-words text-slate-600">
          {event.society?.name}, by {event.organizer?.name}
        </p>
        <p className="text-sm break-words text-slate-600">
          {event.category}, {formatDateTime(event.startsAt)}, {event.venue}, {event.capacity} seats
        </p>
        {event.waitlistCount > 0 && (
          <p className="mt-1 text-sm font-medium text-primary-700">
            On the waitlist: {event.waitlistCount}. Free seats go to them when you approve.
          </p>
        )}
      </div>
      <p className="break-words whitespace-pre-line">{event.description}</p>

      {error && <Alert>{error}</Alert>}

      {isRejecting ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField
            as="textarea"
            rows={2}
            id={`reason-${event._id}`}
            label="Reason for rejection"
            {...field('reason')}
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
            disabled={isApproving}
            onClick={handleApprove}
            className="btn-small text-green-800"
          >
            {isApproving ? 'Approving...' : 'Approve'}
          </button>
          <button
            type="button"
            disabled={isApproving}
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
