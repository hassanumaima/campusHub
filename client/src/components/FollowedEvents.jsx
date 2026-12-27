import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import Alert from './Alert.jsx';
import EmptyState from './EmptyState.jsx';
import EventGrid from './EventGrid.jsx';
import Skeleton from './Skeleton.jsx';

// The Following tab of the student dashboard.
export default function FollowedEvents() {
  const { data, error, isLoading } = useFetch('/societies/following/events');

  if (isLoading) return <Skeleton layout="cards" />;
  if (error) return <Alert>{error}</Alert>;
  if (data.events.length > 0) return <EventGrid events={data.events} />;

  return (
    <EmptyState
      title={data.followedCount === 0 ? 'You do not follow any society yet' : 'No upcoming events'}
      text={
        data.followedCount === 0
          ? 'Follow a society to see its upcoming events here.'
          : 'The societies you follow have nothing planned right now.'
      }
    >
      <Link to="/societies" className="btn-primary">
        Browse societies
      </Link>
    </EmptyState>
  );
}
