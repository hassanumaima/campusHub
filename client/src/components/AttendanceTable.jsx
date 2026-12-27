import { formatDateTime } from '../utils/dates.js';
import EmptyState from './EmptyState.jsx';

export default function AttendanceTable({ registrations, onUndo, isDisabled }) {
  if (registrations.length === 0) {
    return <EmptyState title="No registrations yet" text="Students appear here after they register." />;
  }

  return (
    <div className="overflow-x-auto card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Roll number</th>
            <th className="px-4 py-3 font-medium">Attended</th>
            <th className="px-4 py-3">
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {registrations.map(({ _id, student, attended, attendedAt }) => (
            <tr key={_id}>
              <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
              <td className="px-4 py-3">{student.rollNumber}</td>
              <td className={`px-4 py-3 ${attended ? 'text-green-800' : 'text-slate-500'}`}>
                {attended ? formatDateTime(attendedAt) : 'Not yet'}
              </td>
              <td className="px-4 py-2 text-right">
                {attended && (
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onUndo(_id)}
                    aria-label={`Undo attendance for ${student.name}`}
                    className="btn-small"
                  >
                    Undo
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
