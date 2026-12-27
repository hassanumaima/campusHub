import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import EventGrid from '../components/EventGrid.jsx';
import FeaturedEvent from '../components/FeaturedEvent.jsx';
import HomeStats from '../components/HomeStats.jsx';
import HowItWorks from '../components/HowItWorks.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useEvents from '../hooks/useEvents.js';
import { EVENT_CATEGORIES } from '../utils/eventCategories.js';
import { fadeUp, revealInView, staggerOnLoad } from '../utils/motion.js';

export default function Home() {
  const { user } = useAuth();
  // One request for the whole page: the statistics need every upcoming event (the API sends at most 50).
  const { events, total, isLoading, error } = useEvents('upcoming=true&limit=50');
  const nextEvent = events[0];
  const laterEvents = events.slice(1, 4);
  const isReady = !isLoading && !error;

  return (
    <div className="-mt-8 -mb-8 sm:-mt-10 sm:-mb-10">
      <section className="hero full-bleed py-14 sm:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <m.div {...staggerOnLoad}>
            <m.h1
              variants={fadeUp}
              className="text-4xl leading-tight font-extrabold tracking-tight text-balance text-primary-950 sm:text-6xl sm:leading-[1.05]"
            >
              Your seat at the next campus event
            </m.h1>
            <m.p variants={fadeUp} className="mt-5 max-w-lg text-lg text-slate-700">
              University societies post their workshops, matches and performances here. Pick one, reserve a seat and
              get your ticket right away.
            </m.p>
            <m.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
              <Link to="/events" className="btn-primary">
                Browse events
              </Link>
              <Link to={user ? `/${user.role}` : '/register'} className="btn-secondary">
                {user ? 'Go to dashboard' : 'Create an account'}
              </Link>
            </m.div>
            <m.div variants={fadeUp} className="mt-10">
              <p className="text-sm font-semibold text-primary-950">Find events by category</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {EVENT_CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link to={`/events?category=${category}`} className="btn-small">
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            </m.div>
          </m.div>

          {isLoading && <div className="h-96 rounded-2xl bg-white/60 motion-safe:animate-pulse" />}
          {isReady && nextEvent && (
            <m.div variants={fadeUp} initial="hidden" animate="visible">
              <FeaturedEvent event={nextEvent} />
            </m.div>
          )}
        </div>
      </section>

      <div className="space-y-16 py-12 sm:py-16">
        {isReady && total > 0 && <HomeStats events={events} total={total} />}

        <section>
          <m.div {...revealInView} className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Coming up after that</h2>
            <Link to="/events" className="link shrink-0 text-sm">
              See all events
            </Link>
          </m.div>
          {error && <Alert>{error}</Alert>}
          {isLoading && <Skeleton layout="cards" />}
          {isReady && laterEvents.length === 0 && (
            <EmptyState
              title="Nothing else is planned yet"
              text="New events appear here as soon as they are approved."
            />
          )}
          {isReady && <EventGrid events={laterEvents} />}
        </section>
      </div>

      <HowItWorks />
    </div>
  );
}
