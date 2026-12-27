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
          <h2 className="text-lg leading-snug font-bold break-words text-slate-900 transition-colors group-hover:text-primary-700">
            {society.name}
          </h2>
          <p className="text-sm text-slate-600">{society.category}</p>
        </div>
      </div>
      <p className="mt-4 mb-5 line-clamp-3 break-words text-slate-700">{society.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
        <span className="flex items-center gap-1.5">
          <Icon name="users" className="size-4 text-primary-600" />
          {followerCount} {followerCount === 1 ? 'follower' : 'followers'}
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="calendar" className="size-4 text-primary-600" />
          {upcomingCount} upcoming
        </span>
        {isFollowing && <span className="font-semibold text-primary-700">Following</span>}
      </div>
    </Link>
  );
}
