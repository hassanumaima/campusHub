import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import Alert from '../components/Alert.jsx';
import CreateOrganizerForm from '../components/CreateOrganizerForm.jsx';
import Loading from '../components/Loading.jsx';
import PendingEvents from '../components/PendingEvents.jsx';
import UsersTable from '../components/UsersTable.jsx';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const visibleUsers =
    roleFilter === 'all' ? users : users.filter((user) => user.role === roleFilter);

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
      <p className="mt-1 text-slate-600">Review events and manage accounts.</p>

      <div className="mt-8">
        <PendingEvents />
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-3">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Create organizer</h2>
          <CreateOrganizerForm onCreated={loadUsers} />
        </section>

        <section className="min-w-0 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Users ({visibleUsers.length})</h2>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Role
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-2"
              >
                <option value="all">All</option>
                <option value="student">Students</option>
                <option value="organizer">Organizers</option>
                <option value="admin">Admins</option>
              </select>
            </label>
          </div>

          {error && <Alert>{error}</Alert>}
          {isLoading && <Loading />}
          {!isLoading && !error && <UsersTable users={visibleUsers} />}
        </section>
      </div>
    </>
  );
}
