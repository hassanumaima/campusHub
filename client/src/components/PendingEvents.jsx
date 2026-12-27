import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from './Alert.jsx';
import Loading from './Loading.jsx';
import PendingEventItem from './PendingEventItem.jsx';

export default function PendingEvents() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadEvents = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/events', { params: { status: 'pending' } });
      setEvents(data.events);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleReviewed = (message) => {
    setSuccess(message);
    loadEvents();
  };

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Events waiting for approval ({events.length})</h2>
      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      {isLoading && <Loading />}
      {!isLoading && !error && events.length === 0 && (
        <p className="rounded-lg border border-slate-200 bg-white py-8 text-center text-slate-500">
          No events are waiting for approval.
        </p>
      )}
      <ul className="grid items-start gap-4 lg:grid-cols-2">
        {events.map((event) => (
          <PendingEventItem key={event._id} event={event} onReviewed={handleReviewed} />
        ))}
      </ul>
    </section>
  );
}
