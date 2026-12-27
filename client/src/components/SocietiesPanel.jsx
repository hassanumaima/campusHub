import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import Alert from './Alert.jsx';
import EmptyState from './EmptyState.jsx';
import Skeleton from './Skeleton.jsx';
import SocietyForm from './SocietyForm.jsx';
import SocietyLogo from './SocietyLogo.jsx';

export default function SocietiesPanel() {
  const { data, error, isLoading, reload } = useFetch('/societies');
  // null: no form, 'new': create form, otherwise the _id of the society being edited.
  const [openForm, setOpenForm] = useState(null);

  if (isLoading) return <Skeleton layout="list" />;
  if (error) return <Alert>{error}</Alert>;

  const formProps = {
    onClose: () => setOpenForm(null),
    onSaved: () => {
      setOpenForm(null);
      reload();
    },
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">Societies ({data.societies.length})</h2>
        {openForm !== 'new' && (
          <button type="button" onClick={() => setOpenForm('new')} className="btn-primary">
            Create society
          </button>
        )}
      </div>
      {openForm === 'new' && <SocietyForm {...formProps} />}
      {data.societies.length === 0 && openForm !== 'new' && (
        <EmptyState title="No societies yet" text="Create one, then assign organizers to it in the Users tab." />
      )}

      <ul className="space-y-4">
        {data.societies.map((society) => (
          <li key={society._id}>
            {openForm === society._id ? (
              <SocietyForm society={society} {...formProps} />
            ) : (
              <div className="card flex items-center gap-4 p-5">
                <SocietyLogo society={society} className="size-12" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold break-words text-slate-900">{society.name}</h3>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {society.category}, followers: {society.followerCount}, upcoming events: {society.upcomingCount}
                  </p>
                </div>
                <button type="button" onClick={() => setOpenForm(society._id)} className="btn-small">
                  Edit
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
