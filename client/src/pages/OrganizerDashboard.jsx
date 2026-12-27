import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import EventForm from '../components/EventForm.jsx';
import Loading from '../components/Loading.jsx';
import MyEventItem from '../components/MyEventItem.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  // null: form closed, 'new': creating, an event: editing it
  const [formEvent, setFormEvent] = useState(null);

  const loadEvents = useCallback(async () => {
    try {
      const { data } = await api.get('/events/mine');
      setEvents(data.events);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const openForm = (value) => {
    setError('');
    setSuccess('');
    setFormEvent(value);
    window.scrollTo({ top: 0 });
  };

  const handleSaved = (message) => {
    setFormEvent(null);
    setSuccess(message);
    loadEvents();
  };

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/events/${event._id}`);
      setSuccess('Event deleted.');
      if (formEvent?._id === event._id) setFormEvent(null);
      loadEvents();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My events</h1>
          <p className="mt-1 text-slate-600">{user.society}</p>
        </div>
        {!formEvent && (
          <button type="button" onClick={() => openForm('new')} className="btn-primary">
            Create event
          </button>
        )}
      </div>

      <div className="mt-6 space-y-6">
        {error && <Alert>{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}

        {formEvent && (
          // The key gives each event a fresh form when switching between them.
          <EventForm
            key={formEvent._id || 'new'}
            event={formEvent === 'new' ? undefined : formEvent}
            onSaved={handleSaved}
            onCancel={() => setFormEvent(null)}
          />
        )}

        {isLoading && <Loading />}
        {!isLoading && !error && events.length === 0 && (
          <p className="py-8 text-center text-slate-500">You have not created any events yet.</p>
        )}
        <ul className="space-y-4">
          {events.map((event) => (
            <MyEventItem key={event._id} event={event} onEdit={openForm} onDelete={handleDelete} />
          ))}
        </ul>
      </div>
    </>
  );
}
