import { Link } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import EventGrid from '../components/EventGrid.jsx';
import FeaturedEvent from '../components/FeaturedEvent.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useEvents from '../hooks/useEvents.js';
import { EVENT_CATEGORIES } from '../utils/eventCategories.js';

const steps = [
  { title: 'Reserve your seat', text: 'Register for an approved event while seats are left.' },
  { title: 'Show your ticket', text: 'Give the organizer the ticket code from your dashboard at the door.' },
  { title: 'Keep the certificate', text: 'Download it after the event. Anyone can check that it is genuine.' },
];

export default function Home() {
  const { user } = useAuth();
  const { events, isLoading, error } = useEvents('upcoming=true&limit=4');
  const [nextEvent, ...laterEvents] = events;

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 lg:py-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-balance text-slate-900 sm:text-5xl">
            Your seat at the next campus event
          </h1>
          <p className="mt-5 max-w-lg text-lg text-slate-600">
            University societies post their workshops, matches and performances here. Pick one, reserve a seat and
            get your ticket right away.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/events" className="btn-primary">
              Browse events
            </Link>
            <Link to={user ? `/${user.role}` : '/register'} className="btn-secondary">
              {user ? 'Go to dashboard' : 'Create an account'}
            </Link>
          </div>

          <p className="mt-10 text-sm font-medium text-slate-900">Find events by category</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {EVENT_CATEGORIES.map((category) => (
              <li key={category}>
                <Link to={`/events?category=${category}`} className="btn-small">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {isLoading && <div className="card h-96 bg-slate-100 motion-safe:animate-pulse" />}
        {!isLoading && !error && nextEvent && <FeaturedEvent event={nextEvent} />}
      </section>

      <section>
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Coming up after that</h2>
          <Link to="/events" className="link shrink-0 text-sm">
            See all events
          </Link>
        </div>
        {error && <Alert>{error}</Alert>}
        {isLoading && <Skeleton layout="cards" />}
        {!isLoading && !error && laterEvents.length === 0 && (
          <EmptyState title="Nothing else is planned yet" text="New events appear here as soon as they are approved." />
        )}
        {!isLoading && !error && <EventGrid events={laterEvents} />}
      </section>

      <section className="border-t border-slate-200 pt-10">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">From seat to certificate</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {steps.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
