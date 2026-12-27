import * as m from 'motion/react-m';
import { fadeUp, staggerInView } from '../utils/motion.js';
import EventCard from './EventCard.jsx';

export default function EventGrid({ events }) {
  return (
    <m.ul {...staggerInView} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <m.li key={event._id} variants={fadeUp} className="min-w-0">
          <EventCard event={event} />
        </m.li>
      ))}
    </m.ul>
  );
}
