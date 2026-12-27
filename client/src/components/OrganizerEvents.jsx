import { useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { useToast } from '../context/ToastContext.jsx';
import useFetch from '../hooks/useFetch.js';
import Alert from './Alert.jsx';
import EmptyState from './EmptyState.jsx';
import EventForm from './EventForm.jsx';
import MyEventItem from './MyEventItem.jsx';
import Skeleton from './Skeleton.jsx';

export default function OrganizerEvents() {
  const showToast = useToast();
  const { data, error, isLoading, reload } = useFetch('/events/mine');
  // null: form closed, 'new': creating, an event: editing it
  const [formEvent, setFormEvent] = useState(null);
  const events = data?.events ?? [];

  const openForm = (value) => {
    setFormEvent(value);
    window.scrollTo({ top: 0 });
  };

  const handleSaved = (message) => {
    setFormEvent(null);
    showToast(message);
    reload();
  };

  const handleDelete = async (event) => {
    try {
      await api.delete(`/events/${event._id}`);
      showToast(`"${event.title}" was deleted.`);
      if (formEvent?._id === event._id) setFormEvent(null);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    // Reload after a failure too, because a student may have registered meanwhile.
    await reload();
  };

  const createButton = (
    <button type="button" onClick={() => openForm('new')} className="btn-primary">
      Create event
    </button>
  );

  return (
    <div className="space-y-6">
      {formEvent ? (
        // The key gives each event a fresh form when switching between them.
        <EventForm
          key={formEvent._id || 'new'}
          event={formEvent === 'new' ? undefined : formEvent}
          onSaved={handleSaved}
          onCancel={() => setFormEvent(null)}
        />
      ) : (
        events.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="section-title">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </h2>
            {createButton}
          </div>
        )
      )}

      {error && <Alert>{error}</Alert>}
      {isLoading && <Skeleton layout="list" />}
      {data && events.length === 0 && !formEvent && (
        <EmptyState title="You have not created any events" text="New events go to an admin for approval first.">
          {createButton}
        </EmptyState>
      )}
      <ul className="space-y-4">
        {events.map((event) => (
          <MyEventItem key={event._id} event={event} onEdit={openForm} onDelete={handleDelete} />
        ))}
      </ul>
    </div>
  );
}
