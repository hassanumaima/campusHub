import { formatDateTime } from '../utils/dates.js';

export default function AttendanceTable({ registrations, onUndo, isDisabled }) {
  if (registrations.length === 0) {
    return <p className="py-8 text-center text-slate-500">No students have registered yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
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
