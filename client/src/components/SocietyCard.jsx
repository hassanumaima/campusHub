import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import SocietyLogo from './SocietyLogo.jsx';

export default function SocietyCard({ society }) {
  const { followerCount, upcomingCount, isFollowing } = society;

  return (
    <Link to={`/societies/${society._id}`} className="group card card-lift flex h-full flex-col p-5">
      <div className="flex items-center gap-4">
        <SocietyLogo society={society} />
        <div className="min-w-0">
          <h2 className="text-lg leading-snug font-bold break-words text-heading transition-colors group-hover:text-accent">
            {society.name}
          </h2>
          <p className="text-sm text-muted">{society.category}</p>
        </div>
      </div>
      <p className="mt-4 mb-5 line-clamp-3 break-words text-body">{society.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        <span className="flex items-center gap-1.5">
          <Icon name="users" className="size-4 text-accent" />
          {followerCount} {followerCount === 1 ? 'follower' : 'followers'}
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="calendar" className="size-4 text-accent" />
          {upcomingCount} upcoming
        </span>
        {isFollowing && <span className="font-semibold text-accent">Following</span>}
      </div>
    </Link>
  );
}
