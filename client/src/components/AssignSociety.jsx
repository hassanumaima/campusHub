import { useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { useToast } from '../context/ToastContext.jsx';

// The admin picks another society for an organizer. It is saved right away.
export default function AssignSociety({ organizer, societies, onChange }) {
  const showToast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async (e) => {
    setIsSaving(true);
    try {
      const { data } = await api.patch(`/admin/organizers/${organizer._id}/society`, { society: e.target.value });
      showToast(`${organizer.name} now organizes for ${data.user.society.name}.`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    await onChange();
    setIsSaving(false);
  };

  return (
    <select
      value={organizer.society?._id ?? ''}
      onChange={handleChange}
      disabled={isSaving}
      aria-label={`Society of ${organizer.name}`}
      className="field"
    >
      {!organizer.society && <option value="">Choose a society</option>}
      {societies.map(({ _id, name }) => (
        <option key={_id} value={_id}>
          {name}
        </option>
      ))}
    </select>
  );
}
