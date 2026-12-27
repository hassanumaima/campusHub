import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import CountUp from './CountUp.jsx';

// Shown for a full event: join the waitlist, or see your position and leave it.
export default function WaitlistPanel({ event, position, onChange }) {
  const { user } = useAuth();
  const showToast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (request, message) => {
    setIsSaving(true);
    try {
      await request();
      showToast(message);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    // Reload after a failure too, because a seat may have become free.
    await onChange();
    setIsSaving(false);
  };
  const url = `/events/${event._id}/waitlist`;

  if (position) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 text-center">
          <p className="text-sm font-medium text-primary-950">Your place on the waitlist</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight text-primary-700">
            <CountUp value={position} />
          </p>
          <p className="mt-1 text-sm text-slate-600">You get a seat automatically when it is your turn.</p>
        </div>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => save(() => api.delete(url), 'You left the waitlist.')}
          className="btn-secondary w-full"
        >
          Leave the waitlist
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p>
        All seats are taken.{' '}
        {event.waitlistCount > 0 &&
          `${event.waitlistCount} ${event.waitlistCount === 1 ? 'student is' : 'students are'} waiting.`}
      </p>
      {user ? (
        <button
          type="button"
          disabled={isSaving}
          onClick={() => save(() => api.post(url), 'You are on the waitlist.')}
          className="btn-primary w-full"
        >
          {isSaving ? 'Joining...' : 'Join the waitlist'}
        </button>
      ) : (
        <Link
          to="/login"
          state={{ from: `/events/${event._id}` }}
          className="btn-primary w-full text-center"
        >
          Log in to join the waitlist
        </Link>
      )}
    </div>
  );
}
