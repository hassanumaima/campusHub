import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { isPast } from '../utils/dates.js';
import Alert from './Alert.jsx';
import Confetti from './Confetti.jsx';
import NewTicket from './NewTicket.jsx';
import WaitlistPanel from './WaitlistPanel.jsx';

// Shows the right message or button for this visitor. The server checks every rule again.
export default function RegisterPanel({ event, isRegistered, waitlistPosition, onChange }) {
  const { user } = useAuth();
  const showToast = useToast();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Set only after registering just now: { ticketCode, origin } for the ticket and the confetti.
  const [celebration, setCelebration] = useState(null);

  const handleRegister = async (e) => {
    const { left, top, width } = e.currentTarget.getBoundingClientRect();
    setError('');
    setIsSubmitting(true);

    try {
      const { data } = await api.post(`/events/${event._id}/register`);
      setCelebration({
        ticketCode: data.registration.ticketCode,
        origin: { x: left + width / 2, y: top },
      });
      showToast('You are registered. Your ticket is on your dashboard.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
    // Reload after a failure too, because someone else may have taken the last seat.
    await onChange();
    setIsSubmitting(false);
  };

  const renderAction = () => {
    if (isRegistered) {
      return (
        <>
          {celebration ? (
            <>
              <NewTicket ticketCode={celebration.ticketCode} />
              <Confetti origin={celebration.origin} />
            </>
          ) : (
            <p className="font-medium text-green-800">You are registered for this event.</p>
          )}
          <Link to="/student" className="btn-secondary w-full text-center">
            View my ticket
          </Link>
        </>
      );
    }
    if (isPast(event.startsAt)) return <p>This event has ended, so registration is closed.</p>;
    if (event.status !== 'approved') return <p>Registration opens after the event is approved.</p>;
    if (user && user.role !== 'student') return <p>Only students can register for events.</p>;
    if (event.seatsLeft <= 0) {
      return <WaitlistPanel event={event} position={waitlistPosition} onChange={onChange} />;
    }
    if (!user) {
      return (
        <Link
          to="/login"
          state={{ from: `/events/${event._id}` }}
          className="btn-primary w-full text-center"
        >
          Log in to register
        </Link>
      );
    }
    return (
      <button type="button" onClick={handleRegister} disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Registering...' : 'Register'}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      {error && <Alert>{error}</Alert>}
      {renderAction()}
    </div>
  );
}
