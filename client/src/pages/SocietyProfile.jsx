import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import EventGrid from '../components/EventGrid.jsx';
import FollowButton from '../components/FollowButton.jsx';
import Skeleton from '../components/Skeleton.jsx';
import SocietyLogo from '../components/SocietyLogo.jsx';
import useFetch from '../hooks/useFetch.js';

export default function SocietyProfile() {
  const { id } = useParams();
  const { data, error, isLoading, reload } = useFetch(`/societies/${id}`);

  if (isLoading) return <Skeleton layout="details" />;
  if (error) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-10 text-center">
        <Alert>{error}</Alert>
        <Link to="/societies" className="btn-secondary">
          Back to societies
        </Link>
      </div>
    );
  }

  const { society, followerCount, isFollowing, upcomingEvents, pastEvents } = data;

  return (
    <>
      <Link to="/societies" className="link text-sm">
        Back to societies
      </Link>

      <header className="mt-4 rounded-2xl border border-primary-200 bg-primary-50 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <SocietyLogo society={society} className="size-20 text-2xl" />
          <div className="min-w-0 flex-1 basis-60">
            <h1 className="page-title break-words">{society.name}</h1>
            <p className="mt-1 text-slate-600">
              {society.category}, {followerCount} {followerCount === 1 ? 'follower' : 'followers'}
            </p>
          </div>
          <FollowButton society={society} isFollowing={isFollowing} onChange={reload} />
        </div>
        <p className="mt-6 max-w-3xl break-words whitespace-pre-line text-slate-700">{society.description}</p>
      </header>

      <section className="mt-12">
        <h2 className="section-title mb-5">Upcoming events</h2>
        {upcomingEvents.length > 0 ? (
          <EventGrid events={upcomingEvents} />
        ) : (
          <EmptyState title="No upcoming events" text="Follow this society to see new events on your dashboard." />
        )}
      </section>

      {pastEvents.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title mb-5">Past events</h2>
          <EventGrid events={pastEvents} />
        </section>
      )}
    </>
  );
}
