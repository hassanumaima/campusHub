import { Link } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import EventGrid from '../components/EventGrid.jsx';
import Loading from '../components/Loading.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useEvents from '../hooks/useEvents.js';

const roles = [
  { title: 'Students', text: 'Find events, reserve a seat and keep your ticket codes in one place.' },
  { title: 'Organizers', text: 'Publish events for your society and follow the registrations.' },
  { title: 'Admins', text: 'Review new events and approve or reject them.' },
];

export default function Home() {
  const { user } = useAuth();
  const { events, isLoading, error } = useEvents('upcoming=true&limit=3');

  return (
    <>
      <section className="max-w-2xl py-6 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-5xl">
          Every society event, in one place
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Browse what is happening on campus and register for the events you like.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/events" className="btn-primary">
            Browse events
          </Link>
          <Link to={user ? `/${user.role}` : '/register'} className="btn-secondary">
            {user ? 'Go to dashboard' : 'Create an account'}
          </Link>
        </div>
      </section>

      <section className="py-6">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">Coming up next</h2>
          <Link to="/events" className="text-sm font-medium text-primary-700 hover:underline">
            See all events
          </Link>
        </div>
        {error && <Alert>{error}</Alert>}
        {isLoading && <Loading />}
        {!isLoading && !error && events.length === 0 && (
          <p className="text-slate-600">There are no upcoming events yet. Please check again soon.</p>
        )}
        {!isLoading && !error && <EventGrid events={events} />}
      </section>

      <section className="mt-8 grid gap-6 border-t border-slate-200 pt-10 sm:grid-cols-3">
        {roles.map(({ title, text }) => (
          <div key={title}>
            <h2 className="font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-slate-600">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
