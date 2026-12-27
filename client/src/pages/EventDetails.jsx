import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import EventPoster from '../components/EventPoster.jsx';
import Loading from '../components/Loading.jsx';
import RegisterPanel from '../components/RegisterPanel.jsx';
import SeatsLabel from '../components/SeatsLabel.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime } from '../utils/dates.js';

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const loadEvent = useCallback(async () => {
    try {
      const response = await api.get(`/events/${id}`);
      setData(response.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  // The user is a dependency because the reply depends on who is logged in.
  useEffect(() => {
    loadEvent();
  }, [loadEvent, user]);

  if (error) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-10 text-center">
        <Alert>{error}</Alert>
        <Link to="/events" className="btn-secondary">
          Back to events
        </Link>
      </div>
    );
  }
  if (!data) return <Loading />;

  const { event, isRegistered } = data;
  const details = [
    { label: 'Date and time', value: formatDateTime(event.startsAt) },
    { label: 'Venue', value: event.venue },
    { label: 'Category', value: event.category },
    { label: 'Organized by', value: event.organizer?.society },
  ];

  return (
    <>
      <Link to="/events" className="text-sm font-medium text-primary-700 hover:underline">
        Back to events
      </Link>

      <div className="mt-4 grid items-start gap-8 lg:grid-cols-3">
        <article className="min-w-0 lg:col-span-2">
          <EventPoster event={event} className="h-56 rounded-lg sm:h-80" />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 text-2xl font-bold break-words text-slate-900 sm:text-3xl">{event.title}</h1>
            {event.status !== 'approved' && <StatusBadge status={event.status} />}
          </div>
          <p className="mt-4 break-words whitespace-pre-line">{event.description}</p>
        </article>

        <aside className="space-y-5 rounded-lg border border-slate-200 bg-white p-5">
          <dl className="space-y-3">
            {details.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="font-medium break-words text-slate-900">{value}</dd>
              </div>
            ))}
            <div>
              <dt className="text-sm text-slate-500">Seats</dt>
              <dd>
                <SeatsLabel event={event} /> <span className="text-slate-600">({event.capacity} in total)</span>
              </dd>
            </div>
          </dl>
          <RegisterPanel event={event} isRegistered={isRegistered} onChange={loadEvent} />
        </aside>
      </div>
    </>
  );
}
