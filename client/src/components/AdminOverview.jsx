import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { formatPercent } from '../utils/format.js';
import Alert from './Alert.jsx';
import BarChart from './BarChart.jsx';
import Skeleton from './Skeleton.jsx';
import StatCard from './StatCard.jsx';

export default function AdminOverview() {
  const { data, error, isLoading } = useFetch('/admin/stats');

  if (isLoading) return <Skeleton layout="stats" />;
  if (error) return <Alert>{error}</Alert>;

  const { users, events, registrations, attendance, byCategory, topEvents } = data.stats;

  return (
    <div className="space-y-6">
      {events.pending > 0 && (
        <p className="card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="font-medium text-slate-900">
            {events.pending} {events.pending === 1 ? 'event is' : 'events are'} waiting for your approval.
          </span>
          <Link to="?tab=approvals" className="btn-small">
            Review events
          </Link>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Users"
          value={users.student + users.organizer + users.admin}
          detail={`Students ${users.student}, organizers ${users.organizer}, admins ${users.admin}`}
        />
        <StatCard
          label="Events"
          value={events.approved + events.pending + events.rejected}
          detail={`Approved ${events.approved}, pending ${events.pending}, rejected ${events.rejected}`}
        />
        <StatCard label="Registrations" value={registrations} detail="For all events" />
        <StatCard
          label="Attendance rate"
          value={formatPercent(attendance.rate)}
          detail={`${attendance.attended} of ${attendance.registered} attended past events`}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <BarChart
          title="Registrations by category"
          items={byCategory.map((item) => ({
            id: item.category,
            label: item.category,
            value: item.registrations,
          }))}
          emptyText="The chart appears once students register for events."
        />
        <BarChart
          title="Top events by registrations"
          items={topEvents.map((event) => ({
            id: event._id,
            label: event.title,
            value: event.registrations,
          }))}
          emptyText="The chart appears once students register for events."
        />
      </div>
    </div>
  );
}
