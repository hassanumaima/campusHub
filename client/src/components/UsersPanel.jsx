import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import Alert from './Alert.jsx';
import Skeleton from './Skeleton.jsx';
import UsersTable from './UsersTable.jsx';

export default function UsersPanel() {
  const { data, error, isLoading, reload } = useFetch('/admin/users');
  const { data: societyData } = useFetch('/societies');
  const [role, setRole] = useState('all');

  if (isLoading) return <Skeleton layout="list" />;
  if (error) return <Alert>{error}</Alert>;

  const users = role === 'all' ? data.users : data.users.filter((user) => user.role === role);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">Users ({users.length})</h2>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)} className="field">
            <option value="all">All</option>
            <option value="student">Students</option>
            <option value="organizer">Organizers</option>
            <option value="admin">Admins</option>
          </select>
        </label>
      </div>
      <UsersTable users={users} societies={societyData?.societies ?? []} onChange={reload} />
    </section>
  );
}
