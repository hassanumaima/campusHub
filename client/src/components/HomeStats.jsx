import * as m from 'motion/react-m';
import { fadeUp, staggerInView } from '../utils/motion.js';
import CountUp from './CountUp.jsx';

// Real numbers, calculated from the upcoming events that the Home page has already loaded.
export default function HomeStats({ events, total }) {
  const seats = events.reduce((sum, event) => sum + event.seatsLeft, 0);
  const societies = new Set(events.map((event) => event.organizer?.society)).size;

  const stats = [
    { label: total === 1 ? 'upcoming event' : 'upcoming events', value: total },
    { label: seats === 1 ? 'seat still open' : 'seats still open', value: seats },
    { label: societies === 1 ? 'society hosting' : 'societies hosting', value: societies },
  ];

  return (
    <m.dl {...staggerInView} className="grid grid-cols-3 gap-4 border-y border-slate-200 py-8 text-center">
      {stats.map(({ label, value }) => (
        <m.div key={label} variants={fadeUp} className="flex flex-col-reverse justify-end">
          <dt className="mt-1 text-sm text-slate-600 sm:text-base">{label}</dt>
          <dd className="text-4xl font-extrabold tracking-tight text-primary-700 sm:text-5xl">
            <CountUp value={value} />
          </dd>
        </m.div>
      ))}
    </m.dl>
  );
}
