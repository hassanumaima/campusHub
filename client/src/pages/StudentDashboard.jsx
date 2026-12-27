import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FollowedEvents from '../components/FollowedEvents.jsx';
import RegistrationItem from '../components/RegistrationItem.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Tabs from '../components/Tabs.jsx';
import WaitlistItems from '../components/WaitlistItems.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useFetch from '../hooks/useFetch.js';
import useTab from '../hooks/useTab.js';
import { isPast } from '../utils/dates.js';

const tabs = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'waitlist', label: 'Waitlist' },
  { id: 'following', label: 'Following' },
  { id: 'past', label: 'Past events' },
];

const byDate = (a, b) => new Date(a.event.startsAt) - new Date(b.event.startsAt);

export default function StudentDashboard() {
  const showToast = useToast();
  const { data, error, isLoading, reload } = useFetch('/registrations/mine');
  const tab = useTab(tabs);

  const handleCancel = async (registration) => {
    try {
      await api.delete(`/registrations/${registration._id}`);
      showToast(`Your registration for "${registration.event.title}" was cancelled.`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    await reload();
  };

  // Upcoming: soonest first. Past: most recent first.
  const registrations = data?.registrations ?? [];
  const visible =
    tab === 'upcoming'
      ? registrations.filter(({ event }) => !isPast(event.startsAt)).sort(byDate)
      : registrations.filter(({ event }) => isPast(event.startsAt)).sort((a, b) => byDate(b, a));

  const renderRegistrations = () => (
    <>
      {error && <Alert>{error}</Alert>}
      {isLoading && <Skeleton layout="list" />}

      {data && visible.length === 0 && tab === 'upcoming' && (
        <EmptyState title="No upcoming events" text="Your ticket appears here after you register for an event.">
          <Link to="/events" className="btn-primary">
            Browse events
          </Link>
        </EmptyState>
      )}
      {data && visible.length === 0 && tab === 'past' && (
        <EmptyState title="No past events" text="Certificates for events you attended appear here." />
      )}

      <ul className="space-y-4">
        {visible.map((registration) => (
          <RegistrationItem key={registration._id} registration={registration} onCancel={handleCancel} />
        ))}
      </ul>
    </>
  );

  return (
    <>
      <h1 className="page-title">My dashboard</h1>
      <Tabs tabs={tabs} active={tab} label="Dashboard sections" />

      {tab === 'waitlist' && <WaitlistItems />}
      {tab === 'following' && <FollowedEvents />}
      {(tab === 'upcoming' || tab === 'past') && renderRegistrations()}
    </>
  );
}
