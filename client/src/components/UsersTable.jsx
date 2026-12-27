import AssignSociety from './AssignSociety.jsx';
import EmptyState from './EmptyState.jsx';

export default function UsersTable({ users, societies, onChange }) {
  if (users.length === 0) {
    return <EmptyState title="No users with this role" />;
  }

  return (
    <div className="overflow-x-auto card">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b border-line bg-surface-muted text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Roll number or society</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <tr key={user._id}>
              <td className="px-4 py-3 font-medium text-heading">{user.name}</td>
              <td className="px-4 py-3 capitalize">{user.role}</td>
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3">
                {user.role === 'organizer' ? (
                  <AssignSociety organizer={user} societies={societies} onChange={onChange} />
                ) : (
                  user.rollNumber || '-'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
