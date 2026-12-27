import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import Loading from '../components/Loading.jsx';
import RegistrationItem from '../components/RegistrationItem.jsx';
import { isPast } from '../utils/dates.js';

const byDate = (a, b) => new Date(a.event.startsAt) - new Date(b.event.startsAt);

export default function StudentDashboard() {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadRegistrations = useCallback(async () => {
    try {
      const { data } = await api.get('/registrations/mine');
      setRegistrations(data.registrations);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const handleCancelled = (message) => {
    setSuccess(message);
    loadRegistrations();
  };

  // Upcoming: soonest first. Past: most recent first.
  const upcoming = registrations.filter(({ event }) => !isPast(event.startsAt)).sort(byDate);
  const past = registrations.filter(({ event }) => isPast(event.startsAt)).sort((a, b) => byDate(b, a));

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">My registrations</h1>

      <div className="mt-6 space-y-4">
        {error && <Alert>{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}
        {isLoading && <Loading />}
      </div>

      {!isLoading && !error && (
        <div className="mt-6 space-y-10">
          <section>
            <h2 className="text-lg font-semibold text-slate-900">Upcoming events ({upcoming.length})</h2>
            {upcoming.length === 0 && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-white px-6 py-10 text-center">
                <p className="text-slate-600">You are not registered for any upcoming events.</p>
                <Link to="/events" className="btn-primary mt-4">
                  Browse events
                </Link>
              </div>
            )}
            <ul className="mt-4 space-y-4">
              {upcoming.map((registration) => (
                <RegistrationItem
                  key={registration._id}
                  registration={registration}
                  onCancelled={handleCancelled}
                />
              ))}
            </ul>
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900">Past events ({past.length})</h2>
              <ul className="mt-4 space-y-4">
                {past.map((registration) => (
                  <RegistrationItem key={registration._id} registration={registration} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
