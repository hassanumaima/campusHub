import { useToast } from '../context/ToastContext.jsx';
import useFetch from '../hooks/useFetch.js';
import Alert from './Alert.jsx';
import EmptyState from './EmptyState.jsx';
import PendingEventItem from './PendingEventItem.jsx';
import Skeleton from './Skeleton.jsx';

export default function PendingEvents() {
  const showToast = useToast();
  const { data, error, isLoading, reload } = useFetch('/admin/events?status=pending');

  if (isLoading) return <Skeleton layout="list" />;
  if (error) return <Alert>{error}</Alert>;

  if (data.events.length === 0) {
    return <EmptyState title="Nothing to approve" text="New and edited events appear here before they go public." />;
  }

  const handleReviewed = (message) => {
    showToast(message);
    reload();
  };

  return (
    <section>
      <h2 className="section-title">Waiting for approval ({data.events.length})</h2>
      <ul className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        {data.events.map((event) => (
          <PendingEventItem key={event._id} event={event} onReviewed={handleReviewed} />
        ))}
      </ul>
    </section>
  );
}
