import EventCard from './EventCard.jsx';

export default function EventGrid({ events }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <li key={event._id} className="min-w-0">
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}
