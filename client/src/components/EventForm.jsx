import api from '../api/axios.js';
import useForm from '../hooks/useForm.js';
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
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    event ? toForm(event) : emptyForm,
    async (values) => {
      // The input holds local time. Send it as UTC, so the server's time zone does not matter.
      const body = { ...values, startsAt: new Date(values.startsAt).toISOString() };

      if (event) {
        await api.put(`/events/${event._id}`, body);
        onSaved('Changes saved and sent for approval.');
      } else {
        await api.post('/events', body);
        onSaved('Event created and sent for approval.');
      }
    }
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
      <div>
        <h2 className="section-title">{event ? 'Edit event' : 'Create event'}</h2>
        {event?.status === 'approved' && (
          <p className="mt-1 text-slate-600">
            This event is approved. Saving changes sends it back to the admin for approval.
          </p>
        )}
      </div>
      {formError && <Alert>{formError}</Alert>}

      <FormField label="Title" {...field('title')} minLength={3} maxLength={100} />
      <FormField as="textarea" rows={4} label="Description" {...field('description')} maxLength={2000} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField as="select" label="Category" {...field('category')}>
          <option value="">Choose a category</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </FormField>
        <FormField label="Venue" {...field('venue')} maxLength={120} />
        <FormField label="Starts at" type="datetime-local" {...field('startsAt')} />
        <FormField label="Capacity" type="number" min={1} {...field('capacity')} />
      </div>

      <FormField
        label="Poster image link (optional)"
        type="url"
        required={false}
        {...field('posterUrl')}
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
