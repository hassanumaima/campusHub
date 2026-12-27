import * as m from 'motion/react-m';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { formatDate } from '../utils/dates.js';
import { fadeUp, staggerInView } from '../utils/motion.js';
import Alert from './Alert.jsx';
import FeedbackForm from './FeedbackForm.jsx';
import Skeleton from './Skeleton.jsx';
import Stars from './Stars.jsx';

// Ratings and comments of a past event. Students who attended also see the form.
export default function FeedbackSection({ eventId }) {
  const { data, error, isLoading, reload } = useFetch(`/events/${eventId}/feedback`);
  const { hash } = useLocation();
  const sectionRef = useRef(null);
  const isLoaded = Boolean(data);

  // Links from the dashboards end in #feedback. The browser cannot jump there by itself,
  // because this section did not exist yet when the page opened.
  useEffect(() => {
    if (isLoaded && hash === '#feedback') sectionRef.current.scrollIntoView();
  }, [isLoaded, hash]);

  return (
    <section ref={sectionRef} className="mt-12 scroll-mt-6">
      <h2 className="section-title">Feedback</h2>
      <div className="mt-4 space-y-6">
        {isLoading && <Skeleton layout="list" />}
        {error && <Alert>{error}</Alert>}

        {data && (
          <>
            {data.count > 0 ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900">{data.average}</span>
                <Stars rating={data.average} className="size-6" />
                <span className="text-slate-600">
                  {data.count} {data.count === 1 ? 'rating' : 'ratings'}
                </span>
              </div>
            ) : (
              <p className="text-slate-600">Nobody has rated this event yet.</p>
            )}

            {data.mine && <FeedbackForm eventId={eventId} mine={data.mine} onSaved={reload} />}

            {data.comments.length > 0 && (
              <m.ul {...staggerInView} className="space-y-4">
                {data.comments.map(({ firstName, rating, comment, ratedAt }) => (
                  <m.li key={`${firstName}-${ratedAt}`} variants={fadeUp} className="card p-5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold text-slate-900">{firstName}</span>
                      <Stars rating={rating} className="size-4" />
                      <span className="text-sm text-slate-500">{formatDate(ratedAt)}</span>
                    </div>
                    <p className="mt-2 break-words whitespace-pre-line">{comment}</p>
                  </m.li>
                ))}
              </m.ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
