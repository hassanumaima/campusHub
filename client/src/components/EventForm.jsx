import { useState } from 'react';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { toInputValue } from '../utils/dates.js';
import { EVENT_CATEGORIES } from '../utils/eventCategories.js';
import Alert from './Alert.jsx';
import FormField from './FormField.jsx';

const emptyForm = {
  title: '',
  description: '',
  category: '',
  venue: '',
  startsAt: '',
  capacity: '',
  posterUrl: '',
};

const toForm = ({ title, description, category, venue, startsAt, capacity, posterUrl }) => ({
  title,
  description,
  category,
  venue,
  startsAt: toInputValue(startsAt),
  capacity,
  posterUrl,
});

// Creates a new event, or edits one when the event prop is given.
export default function EventForm({ event, onSaved, onCancel }) {
  const [form, setForm] = useState(event ? toForm(event) : emptyForm);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // The input holds local time. Send it as UTC, so the server's time zone does not matter.
    const body = { ...form, startsAt: new Date(form.startsAt).toISOString() };

    try {
      if (event) {
        await api.put(`/events/${event._id}`, body);
      } else {
        await api.post('/events', body);
      }
      onSaved(event ? 'Changes saved and sent for approval.' : 'Event created and sent for approval.');
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-slate-900">{event ? 'Edit event' : 'Create event'}</h2>
      {event?.status === 'approved' && (
        <p className="text-sm text-slate-600">
          This event is approved. Saving changes sends it back to the admin for approval.
        </p>
      )}
      {error && <Alert>{error}</Alert>}

      <FormField label="Title" name="title" value={form.title} onChange={handleChange} minLength={3} maxLength={100} />
      <FormField
        as="textarea"
        rows={4}
        label="Description"
        name="description"
        value={form.description}
        onChange={handleChange}
        maxLength={2000}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField as="select" label="Category" name="category" value={form.category} onChange={handleChange}>
          <option value="">Choose a category</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </FormField>
        <FormField label="Venue" name="venue" value={form.venue} onChange={handleChange} maxLength={120} />
        <FormField
          label="Starts at"
          name="startsAt"
          type="datetime-local"
          value={form.startsAt}
          onChange={handleChange}
        />
        <FormField
          label="Capacity"
          name="capacity"
          type="number"
          min={1}
          value={form.capacity}
          onChange={handleChange}
        />
      </div>

      <FormField
        label="Poster image link (optional)"
        name="posterUrl"
        type="url"
        required={false}
        value={form.posterUrl}
        onChange={handleChange}
        maxLength={500}
        placeholder="https://"
        hint="Without an image, a poster for the category is shown."
      />

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Saving...' : event ? 'Save changes' : 'Create event'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
